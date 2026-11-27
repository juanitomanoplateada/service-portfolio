// Funciones puras, sin Angular: se pueden ejecutar con Node directamente
// (por eso los tipos se importan con `import type`).
import type { GalleryImage, ProjectSource } from '../models/project-book.model';

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)$/i;

/** Nombres de archivo que no son capturas: iconos y logos de la cabecera del README. */
const NOT_A_SCREENSHOT = /(^|[\s._-])(icon|logo|favicon|badge)/i;

/** Una <img> con ancho fijado hasta este valor es un logo o un icono, no una captura. */
const MAX_ICON_WIDTH = 200;

/**
 * <img ...> de HTML, o ![alt](...) de Markdown, en orden de aparición.
 * Solo localiza cada imagen; lo de dentro se lee después con parseImage, así
 * la expresión se queda sencilla (y sin riesgo de retroceso catastrófico).
 */
const IMAGE_TAG = /<img\b[^>]*>|!\[[^\]]*\]\([^)]*\)/gi;

interface ReadmeImage {
    src?: string;
    alt: string;
    /** Ancho fijado en la etiqueta; NaN si no lo tiene (Markdown nunca lo tiene). */
    width: number;
}

function attr(tag: string, name: string): string | undefined {
    const m = new RegExp(String.raw`\s${name}\s*=\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(tag);
    return m ? (m[1] ?? m[2]) : undefined;
}

/**
 * Lo que puede seguir a la ruta en `![alt](ruta "título")`: nada o un título
 * entre comillas. La comilla de cierre es opcional porque IMAGE_TAG corta en el
 * primer «)», y un título puede llevar paréntesis: 'Pantalla (compacta)'.
 */
const MD_TITLE = /^(?:["'][^"']*["']?)?$/;

/** `![alt](ruta "título")`: el texto alternativo y la ruta, sin el título ni los <>. */
function parseMarkdownImage(token: string): ReadmeImage {
    const close = token.indexOf('](');
    const alt = token.slice(2, close);
    const target = token.slice(close + 2, -1).trim();
    const first = target.split(/\s/, 1)[0];
    // Con algo que no es un título detrás, GitHub no lo pinta como imagen
    if (!MD_TITLE.test(target.slice(first.length).trim())) return { alt, width: Number.NaN };
    const src = first.startsWith('<') ? first.slice(1).replace(/>$/, '') : first;
    return { src: src || undefined, alt, width: Number.NaN };
}

function parseImage(token: string): ReadmeImage {
    if (!token.startsWith('<')) return parseMarkdownImage(token);
    return {
        src: attr(token, 'src'),
        alt: attr(token, 'alt') ?? '',
        width: Number.parseInt(attr(token, 'width') ?? '', 10),
    };
}

/** Ruta relativa dentro del repo, o null si la imagen es externa (insignias, data:, anclas). */
function toRepoPath(src: string): string | null {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(src)) return null;
    const path = src.split(/[?#]/)[0].replace(/^\.?\//, '');
    try {
        return decodeURIComponent(path);
    } catch {
        return path;
    }
}

/** Del repo, bajo la carpeta de capturas, con extensión de imagen y sin pinta de icono o logo. */
function isScreenshot(path: string | null, dir: string, width: number): path is string {
    if (!path?.startsWith(dir) || !IMAGE_EXT.test(path)) return false;
    if (NOT_A_SCREENSHOT.test(path.split('/').pop()!)) return false;
    return Number.isNaN(width) || width > MAX_ICON_WIDTH;
}

/** 'main-oscuro.png' -> 'Main oscuro', para capturas sin texto alternativo. */
function captionFromFile(path: string): string {
    const name = path.split('/').pop()!.replace(IMAGE_EXT, '').replaceAll(/[-_]+/g, ' ').trim();
    return name.charAt(0).toUpperCase() + name.slice(1);
}

export function rawUrl(source: ProjectSource, path: string): string {
    const encoded = path.split('/').map(encodeURIComponent).join('/');
    return `https://raw.githubusercontent.com/${source.owner}/${source.repo}/${source.branch}/${encoded}`;
}

/**
 * Las capturas que muestra un README, en su orden y con su texto alternativo.
 * Se queda solo con imágenes del propio repo bajo `screenshotsDir`, y descarta
 * iconos y logos (por nombre o por un ancho fijado pequeño).
 */
export function extractScreenshots(markdown: string, source: ProjectSource): GalleryImage[] {
    return readmeImages(markdown, source);
}

/**
 * La galería completa: el banner del proyecto (si lo tiene) y después las
 * capturas del README, sin repetir el banner si el README también lo muestra.
 */
export function buildGallery(markdown: string, source: ProjectSource): GalleryImage[] {
    const screenshots = readmeImages(markdown, source);
    if (!source.cover) return screenshots;

    const cover: GalleryImage = { src: rawUrl(source, source.cover.path), caption: source.cover.caption };
    return [cover, ...screenshots.filter((img) => img.src !== cover.src)];
}

function readmeImages(markdown: string, source: ProjectSource): GalleryImage[] {
    const dir = source.screenshotsDir.replace(/^\.?\//, '');
    const images = new Map<string, GalleryImage>();

    for (const [token] of markdown.matchAll(IMAGE_TAG)) {
        const { src, alt, width } = parseImage(token);
        const path = src ? toRepoPath(src) : null;
        if (!isScreenshot(path, dir, width) || images.has(path)) continue;

        images.set(path, { src: rawUrl(source, path), caption: alt.trim() || captionFromFile(path) });
    }
    return [...images.values()];
}
