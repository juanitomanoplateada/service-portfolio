#!/usr/bin/env node
/**
 * Convierte las imágenes fuente (design/images) a WebP para la web (public).
 *
 * Por qué: el retrato pesaba 430 KB en PNG y además era el favicon, así que
 * se descargaba entero antes de pintar nada; la primera captura de GELI
 * pasaba de 1,3 MB. En un teléfono con datos móviles eso es lo que más
 * tarda en llegar. A la resolución que de verdad se muestran, en WebP,
 * bajan a una fracción.
 *
 * Tras cambiar o añadir una imagen en design/images:
 *     npm run optimize:images
 *
 * Igual que bake-textures.mjs: rasteriza con Chrome sin interfaz.
 * Ruta de Chrome: variable CHROME_PATH, o las ubicaciones habituales.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'design', 'images');
const outDir = join(root, 'public');

/**
 * src: archivo dentro de design/images
 * out: ruta de salida dentro de public
 * max: lado mayor en px (no amplía si la fuente es más pequeña)
 * box: lienzo cuadrado de ese lado, con la imagen contenida y centrada (iconos)
 * type/q: formato y calidad de salida
 * matte: color de fondo (los iconos de iOS no admiten transparencia)
 */
const SPECS = [
    // Retrato: se ve a 300x400 en escritorio (cover) y a 150x200 en el móvil.
    // 820 px cubren el 2x del escritorio y el 3x del móvil.
    { src: 'raaa.png', out: 'raaa.webp', max: 820, type: 'image/webp', q: 0.86 },
    // Favicon e icono de inicio en iOS: el PNG de 1000 px no hace falta para 32 px
    { src: 'raaa.png', out: 'icon-96.png', box: 96, type: 'image/png' },
    { src: 'raaa.png', out: 'apple-touch-icon.png', box: 180, type: 'image/png', matte: '#800000', pad: 0.12 },
    // Capturas de GELI: miniaturas de ~250 px y visor al 90 % de la pantalla
    ...[1, 2, 3, 4, 5, 6].map((n) => ({
        src: `geli/${n}.png`,
        out: `geli/${n}.webp`,
        max: 1600,
        type: 'image/webp',
        q: 0.82,
    })),
];

function findChrome() {
    const candidates = [
        process.env.CHROME_PATH,
        'C:/Program Files/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
        'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
    ].filter(Boolean);
    const found = candidates.find((p) => existsSync(p));
    if (!found) {
        throw new Error('No encuentro Chrome. Indica la ruta con CHROME_PATH=/ruta/a/chrome');
    }
    return found;
}

// Cada fuente se incrusta una sola vez aunque salgan varias imágenes de ella
const sources = [...new Set(SPECS.map((s) => s.src))];
const uris = sources.map((src) => {
    const data = readFileSync(join(srcDir, src)).toString('base64');
    return `data:image/png;base64,${data}`;
});

// Todo síncrono: --dump-dom no espera a promesas ni a toBlob (ver bake-textures)
const imgs = uris.map((uri, i) => `<img id="s${i}" src="${uri}" style="display:none">`).join('');
const page = `<!doctype html><meta charset="utf-8">${imgs}<pre id="out"></pre>
<script>
const sources = ${JSON.stringify(sources)};
const specs = ${JSON.stringify(SPECS)};
addEventListener('load', () => {
  try {
    const lines = specs.map((s) => {
      const img = document.getElementById('s' + sources.indexOf(s.src));
      const w = img.naturalWidth, h = img.naturalHeight;
      const c = document.createElement('canvas');
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      if (s.box) {
        c.width = c.height = s.box;
        if (s.matte) { ctx.fillStyle = s.matte; ctx.fillRect(0, 0, s.box, s.box); }
        const inner = s.box * (1 - 2 * (s.pad || 0));
        const k = inner / Math.max(w, h);
        ctx.drawImage(img, (s.box - w * k) / 2, (s.box - h * k) / 2, w * k, h * k);
      } else {
        const k = Math.min(1, s.max / Math.max(w, h));
        c.width = Math.round(w * k);
        c.height = Math.round(h * k);
        if (s.matte) { ctx.fillStyle = s.matte; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0, c.width, c.height);
      }
      return s.out + '|' + c.width + 'x' + c.height + '|' + c.toDataURL(s.type, s.q).split(',')[1];
    });
    document.getElementById('out').textContent = lines.join('\\n');
  } catch (e) {
    document.getElementById('out').textContent = 'ERROR|' + e;
  }
});
</script>`;

const work = mkdtempSync(join(tmpdir(), 'optimize-images-'));
try {
    const htmlPath = join(work, 'optimize.html');
    writeFileSync(htmlPath, page);

    const dom = execFileSync(
        findChrome(),
        [
            '--headless=new',
            '--disable-gpu',
            '--hide-scrollbars',
            '--virtual-time-budget=60000',
            `--user-data-dir=${join(work, 'profile')}`,
            '--dump-dom',
            pathToFileURL(htmlPath).href,
        ],
        { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 },
    );

    const body = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1]?.trim() ?? '';
    if (!body || body.startsWith('ERROR|')) {
        throw new Error(`Chrome no devolvió las imágenes: ${body.slice(0, 200) || '(vacío)'}`);
    }

    for (const line of body.split('\n')) {
        const [out, size, b64] = line.split('|');
        const buf = Buffer.from(b64, 'base64');
        const dest = join(outDir, out);
        mkdirSync(dirname(dest), { recursive: true });
        writeFileSync(dest, buf);
        console.log(`${out.padEnd(22)} ${size.padEnd(10)} ${(buf.length / 1024).toFixed(1)} KB`);
    }
} finally {
    rmSync(work, { recursive: true, force: true });
}
