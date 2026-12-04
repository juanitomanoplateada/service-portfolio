#!/usr/bin/env node
/**
 * Genera el PDF de la hoja de vida a partir de design/cv/cv.html.
 *
 * Lo imprime Chrome sin interfaz: texto real (no una imagen), enlaces
 * activos, PDF etiquetado para que el orden de lectura sea el del documento,
 * y la tipografía incrustada. El tamaño de página y los márgenes los fija
 * @page en cv.css.
 *
 *     npm run build:cv
 *
 * Ruta de Chrome: variable CHROME_PATH, o las ubicaciones habituales.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { findChrome } from './find-chrome.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'design', 'cv', 'cv.html');
const output = join(root, 'public', 'cv', 'Edwin-Nino-Torres-CV.pdf');

mkdirSync(dirname(output), { recursive: true });
const work = mkdtempSync(join(tmpdir(), 'build-cv-'));
try {
    execFileSync(
        findChrome(),
        [
            '--headless=new',
            '--disable-gpu',
            '--no-pdf-header-footer',
            '--export-tagged-pdf',
            '--generate-pdf-document-outline',
            // Tiempo para que carguen las fuentes antes de imprimir
            '--virtual-time-budget=10000',
            `--user-data-dir=${join(work, 'profile')}`,
            `--print-to-pdf=${output}`,
            pathToFileURL(source).href,
        ],
        { stdio: 'ignore' },
    );
} finally {
    rmSync(work, { recursive: true, force: true });
}

// Comprobación mínima: que exista y cuántas páginas tiene (una es lo ideal)
const pdf = readFileSync(output, 'latin1');
const pages = (pdf.match(/\/Type\s*\/Page(?!s)/g) ?? []).length;
const size = (statSync(output).size / 1024).toFixed(1);
console.log(`public/cv/Edwin-Nino-Torres-CV.pdf  ${pages} página(s)  ${size} KB`);
if (pages !== 1) {
    console.warn('Aviso: la hoja de vida ocupa más de una página.');
}
