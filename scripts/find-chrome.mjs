import { existsSync } from 'node:fs';

/**
 * Ruta de Chrome (o Edge) para los scripts que rasterizan o imprimen con el
 * navegador sin interfaz: la variable CHROME_PATH, o las ubicaciones
 * habituales en Windows, macOS y Linux.
 */
export function findChrome() {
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
