#!/usr/bin/env node
/**
 * Hornea las texturas procedurales (SVG con feTurbulence) a WebP.
 *
 * Por qué: un feTurbulence no se guarda como imagen. El navegador recalcula
 * el ruido cada vez que pinta el elemento, y como Angular recrea la sección
 * en cada navegación, lo pagaba en cada transición (fotogramas de 100-375 ms).
 * Un WebP se decodifica una vez y la GPU lo reescala gratis.
 *
 * Las fuentes editables viven en design/textures/*.svg. Tras tocarlas:
 *     npm run bake:textures
 *
 * Rasteriza con Chrome sin interfaz, el mismo motor que pinta la web, así
 * que el resultado coincide píxel a píxel con el SVG en el navegador.
 * Ruta de Chrome: variable CHROME_PATH, o las ubicaciones habituales.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'design', 'textures');
const outDir = join(root, 'public', 'textures');

/**
 * name: archivo en design/textures (sin extensión)
 * w, h: tamaño natural del mosaico en px CSS
 * scale: 2 para pantallas de alta densidad; 1 donde el detalle no lo pide
 * q: calidad WebP (0-1)
 * matte: color de fondo para hornear opaco. Chrome codifica el alfa del WebP
 *        sin pérdida, y con ruido fino dentro no comprime: la madera pesaba
 *        436 KB y el papel 642 KB. Opacas se aplican con modo de mezcla
 *        (multiply sobre blanco, overlay sobre gris medio) y bajan a decenas.
 */
const SPECS = [
    // Sobre gris medio, para background-blend-mode: overlay (oscurece y aclara)
    { name: 'wood-grain', w: 640, h: 320, scale: 2, q: 0.8, matte: '#808080' },
    // Sobre blanco, para background-blend-mode: multiply (solo oscurece)
    { name: 'aged-paper', w: 420, h: 420, scale: 2, q: 0.8, matte: '#ffffff' },
    // Se muestra a 200-260 px: 520 px cubre el 2x sin hornear de más
    { name: 'leather', w: 400, h: 400, scale: 1.3, q: 0.8 },
    { name: 'brushed-metal', w: 512, h: 256, scale: 2, q: 0.8 },
    { name: 'linen', w: 256, h: 256, scale: 2, q: 0.8 },
    // Ruido puro a 1x: a 2x pesa el triple y no se distingue. Sobre gris medio,
    // que en soft-light es neutro, para que no lleve alfa
    { name: 'film-grain', w: 220, h: 220, scale: 1, q: 0.8, matte: '#808080' },
    // Nubes difuminadas: se ven reescaladas y el desenfoque oculta el 1x
    { name: 'clouds', w: 1024, h: 512, scale: 1, q: 0.82 },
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

const specs = SPECS.map((s) => {
    const svg = readFileSync(join(srcDir, `${s.name}.svg`));
    return { ...s, uri: `data:image/svg+xml;base64,${svg.toString('base64')}` };
});

// Todo síncrono a propósito: --dump-dom no espera a promesas ni a toBlob.
// Las <img> del documento retrasan el evento load, y en load ya se pueden
// pintar en el canvas y exportar con toDataURL sin esperar a nada.
const imgs = specs.map((s, i) => `<img id="i${i}" src="${s.uri}" style="display:none">`).join('');
const page = `<!doctype html><meta charset="utf-8">${imgs}<pre id="out"></pre>
<script>
const specs = ${JSON.stringify(specs.map(({ uri, ...rest }) => rest))};
addEventListener('load', () => {
  try {
    const lines = specs.map((s, i) => {
      const c = document.createElement('canvas');
      c.width = s.w * s.scale;
      c.height = s.h * s.scale;
      const ctx = c.getContext('2d');
      if (s.matte) {
        ctx.fillStyle = s.matte;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.drawImage(document.getElementById('i' + i), 0, 0, c.width, c.height);
      return s.name + '|' + c.toDataURL('image/webp', s.q).split(',')[1];
    });
    document.getElementById('out').textContent = lines.join('\\n');
  } catch (e) {
    document.getElementById('out').textContent = 'ERROR|' + e;
  }
});
</script>`;

const work = mkdtempSync(join(tmpdir(), 'bake-textures-'));
try {
    const htmlPath = join(work, 'bake.html');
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
        { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );

    const body = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/)?.[1]?.trim() ?? '';
    if (!body || body.startsWith('ERROR|')) {
        throw new Error(`Chrome no devolvió las texturas: ${body.slice(0, 200) || '(vacío)'}`);
    }

    for (const line of body.split('\n')) {
        const [name, b64] = line.split('|');
        const buf = Buffer.from(b64, 'base64');
        writeFileSync(join(outDir, `${name}.webp`), buf);
        const spec = SPECS.find((s) => s.name === name);
        console.log(
            `${name.padEnd(14)} ${spec.w * spec.scale}x${spec.h * spec.scale}  ${(buf.length / 1024).toFixed(1)} KB`,
        );
    }
} finally {
    rmSync(work, { recursive: true, force: true });
}
