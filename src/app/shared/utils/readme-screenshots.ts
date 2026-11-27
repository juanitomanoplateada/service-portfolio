// Funciones puras, sin Angular: se pueden ejecutar con Node directamente
// (por eso los tipos se importan con `import type`).
import type { GalleryImage, ProjectSource } from '../models/project-book.model';

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif)$/i;

/** Nombres de archivo que no son capturas: iconos y logos de la cabecera del README. */
const NOT_A_SCREENSHOT = /(^|[\s._-])(icon|logo|favicon|badge)/i;

/** Una <img> con ancho fijado hasta este valor es un logo o un icono, no una captura. */
const MAX_ICON_WIDTH = 200;

/** <img ...> de HTML, o ![alt](ruta "título") de Markdown, en orden de aparición. */
const IMAGE_TAG = /<img\b[^>]*>|!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/gi;

function attr(tag: string, name: string): string | undefined {
    const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
    return m ? (m[1] ?? m[2]) : undefined;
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

/** 'main-oscuro.png' -> 'Main oscuro', para capturas sin texto alternativo. */
function captionFromFile(path: string): string {
    const name = path.split('/').pop()!.replace(IMAGE_EXT, '').replace(/[-_]+/g, ' ').trim();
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
    const seen = new Set<string>();
    const images: GalleryImage[] = [];

    for (const m of markdown.matchAll(IMAGE_TAG)) {
        const isHtml = m[0].startsWith('<');
        const src = isHtml ? attr(m[0], 'src') : m[2];
        const alt = (isHtml ? attr(m[0], 'alt') : m[1])?.trim() ?? '';
        const width = isHtml ? Number.parseInt(attr(m[0], 'width') ?? '', 10) : Number.NaN;
        if (!src) continue;

        const path = toRepoPath(src);
        if (!path || !path.startsWith(dir) || !IMAGE_EXT.test(path)) continue;
        if (NOT_A_SCREENSHOT.test(path.split('/').pop()!)) continue;
        if (width <= MAX_ICON_WIDTH) continue;
        if (seen.has(path)) continue;

        seen.add(path);
        images.push({ src: rawUrl(source, path), caption: alt || captionFromFile(path) });
    }
    return images;
}
