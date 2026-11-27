import { buildGallery, extractScreenshots, rawUrl } from './readme-screenshots';
import { ProjectSource } from '../models/project-book.model';

const src: ProjectSource = {
    owner: 'juanitomanoplateada',
    repo: 'raaadio',
    branch: 'main',
    screenshotsDir: 'docs/screenshots/',
};
const raw = (path: string) => `https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/${path}`;

describe('extractScreenshots', () => {
    it('toma <img> y ![]() en el orden del README, con su texto alternativo', () => {
        const md = `
<img src="docs/screenshots/main-oscuro.png" alt="Pantalla principal en tema oscuro" width="900">
Texto intermedio.
![Pauta de cuñas](docs/screenshots/publicidad.png)
<img alt="Botonera" src='docs/screenshots/botonera.png'>`;

        expect(extractScreenshots(md, src)).toEqual([
            { src: raw('docs/screenshots/main-oscuro.png'), caption: 'Pantalla principal en tema oscuro' },
            { src: raw('docs/screenshots/publicidad.png'), caption: 'Pauta de cuñas' },
            { src: raw('docs/screenshots/botonera.png'), caption: 'Botonera' },
        ]);
    });

    it('descarta insignias externas, iconos, logos y lo que queda fuera de la carpeta', () => {
        const md = `
<img src="https://img.shields.io/badge/licencia-MIT-green" alt="Licencia MIT">
<img src="https://github.com/x/y/actions/workflows/build.yml/badge.svg" alt="CI">
<img src="Assets/RAAADIO%20ICON.png" alt="" width="96">
<img src="docs/screenshots/app-icon.png" alt="Icono">
<img src="docs/screenshots/logo_uptc.png" alt="Logo">
<img src="docs/diagramas/arquitectura.png" alt="Fuera de la carpeta">
![Documento](docs/screenshots/manual.pdf)
![Historial](docs/screenshots/historial.png)`;

        expect(extractScreenshots(md, src).map((i) => i.caption)).toEqual(['Historial']);
    });

    it('descarta el logo de cabecera por su ancho fijado pequeño aunque esté en la carpeta', () => {
        const ytapdf: ProjectSource = { ...src, repo: 'ytaPDF', screenshotsDir: 'public/' };
        const md = `
<img src="public/ytaPDF.png" alt="ytaPDF" width="160"/>
<img src="public/1.png" alt="Pantalla de inicio" width="820"/>`;

        expect(extractScreenshots(md, ytapdf).map((i) => i.caption)).toEqual(['Pantalla de inicio']);
    });

    it('acepta rutas con ./ o / inicial, quita la consulta y no repite capturas', () => {
        const md = `
![Uno](./docs/screenshots/uno.png?raw=true)
![Uno otra vez](/docs/screenshots/uno.png)`;

        expect(extractScreenshots(md, src)).toEqual([{ src: raw('docs/screenshots/uno.png'), caption: 'Uno' }]);
    });

    it('codifica los espacios de la ruta y saca el pie del nombre si no hay texto alternativo', () => {
        const md = `<img src="docs/screenshots/buscar%20en-internet.png">`;

        expect(extractScreenshots(md, src)).toEqual([
            { src: raw('docs/screenshots/buscar%20en-internet.png'), caption: 'Buscar en internet' },
        ]);
    });

    it('devuelve una lista vacía si el README no muestra capturas', () => {
        expect(extractScreenshots('# Proyecto\n\nSin imágenes.', src)).toEqual([]);
    });

    it('lee ![]() con título, con la ruta entre <> y con paréntesis dentro del título', () => {
        const md = `
![Con título](docs/screenshots/titulo.png "Un título")
![Entre ángulos](<docs/screenshots/angulos.png>)
![Paréntesis](docs/screenshots/parentesis.png 'Pantalla (compacta)')
![](docs/screenshots/sin-alt.png)`;

        expect(extractScreenshots(md, src)).toEqual([
            { src: raw('docs/screenshots/titulo.png'), caption: 'Con título' },
            { src: raw('docs/screenshots/angulos.png'), caption: 'Entre ángulos' },
            { src: raw('docs/screenshots/parentesis.png'), caption: 'Paréntesis' },
            { src: raw('docs/screenshots/sin-alt.png'), caption: 'Sin alt' },
        ]);
    });
});

describe('buildGallery', () => {
    const withCover: ProjectSource = {
        ...src,
        cover: { path: 'Assets/about-banner.png', caption: 'Banner de RAAADIO' },
    };
    const banner = { src: raw('Assets/about-banner.png'), caption: 'Banner de RAAADIO' };

    it('pone el banner primero, aunque esté fuera de la carpeta de capturas', () => {
        const md = `![Botonera](docs/screenshots/botonera.png)`;

        expect(buildGallery(md, withCover)).toEqual([
            banner,
            { src: raw('docs/screenshots/botonera.png'), caption: 'Botonera' },
        ]);
    });

    it('no repite el banner si el README también lo muestra como captura', () => {
        const dentro: ProjectSource = { ...src, cover: { path: 'docs/screenshots/portada.png', caption: 'Portada' } };
        const md = `![Otra](docs/screenshots/otra.png)\n![Portada](docs/screenshots/portada.png)`;

        expect(buildGallery(md, dentro).map((i) => i.caption)).toEqual(['Portada', 'Otra']);
    });

    it('muestra el banner aunque el README no tenga capturas', () => {
        expect(buildGallery('# RAAADIO', withCover)).toEqual([banner]);
    });

    it('sin banner, es la lista de capturas del README', () => {
        const md = `![Historial](docs/screenshots/historial.png)`;

        expect(buildGallery(md, src)).toEqual(extractScreenshots(md, src));
    });
});

describe('rawUrl', () => {
    it('apunta a la rama del repositorio', () => {
        expect(rawUrl(src, 'README.md')).toBe(raw('README.md'));
    });
});
