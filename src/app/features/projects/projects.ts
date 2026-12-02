import { Component } from '@angular/core';
import { BookShelfComponent } from '../../shared/components/book-shelf/book-shelf.component';
import { ProjectBook } from '../../shared/models/project-book.model';

const OWNER = 'juanitomanoplateada';

/*
 * Resúmenes a partir de los README de cada repositorio (noviembre de 2026).
 * Dos frases: el detalle está en el README, a un clic con «Repositorio».
 *
 * Galerías:
 *  - Con `source`: se leen del README del repo al abrir Desarrollos (ver
 *    ProjectGalleryService): mismas capturas, mismo orden, mismo pie de foto.
 *    `galleryImages` es solo el respaldo por si GitHub no responde, y también
 *    apunta al repositorio.
 *  - Sin `source` (repositorio privado, como GELI): `galleryImages` es la
 *    galería, con las capturas en public/.
 */
@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [BookShelfComponent],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class Projects {
  projects: ProjectBook[] = [
    {
      id: '1',
      title: 'LancerosFM',
      subtitle: 'Sitio y reproductor en vivo de la emisora',
      description: 'Sitio oficial de Lanceros Stereo 94.1 FM, emisora comunitaria de Tuta (Boyacá). Transmite en vivo sin backend propio, muestra la canción al aire en tiempo real y se instala como aplicación.',
      technologies: ['Angular 22', 'TypeScript 6', 'SCSS', 'Server-Sent Events', 'PWA', 'Vitest', 'Vercel'],
      spineColor: '#02203fff',
      spineTextColor: '#ECF0F1',
      websiteUrl: 'https://www.lancerosfm.com',
      repoUrl: 'https://github.com/juanitomanoplateada/lancerosfm',
      source: { owner: OWNER, repo: 'lancerosfm', branch: 'master', screenshotsDir: 'docs/screenshots/' },
      galleryImages: [
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/lancerosfm/master/docs/screenshots/desktop.png', caption: 'Portada en un computador: el logo de la emisora como botón de reproducir, la canción al aire y el acceso para pedir canciones' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/lancerosfm/master/docs/screenshots/mobile.png', caption: 'Portada en el celular con el reproductor y las pestañas de navegación' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/lancerosfm/master/docs/screenshots/mobile-request.png', caption: 'Formulario para pedir una canción por WhatsApp' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/lancerosfm/master/docs/screenshots/mobile-recent.png', caption: 'Lista de las canciones que sonaron hace poco' },
      ]
    },
    {
      id: '2',
      title: 'GELI',
      subtitle: 'Gestor de Equipos de Laboratorio Institucional',
      description: 'Sistema del INCITEMA (UPTC) que controla el uso de los equipos de laboratorio: permisos, sesiones, inventario y reportes. Pasó de prototipo académico a solución entregada sobre Spring Boot, Oracle y Keycloak.',
      technologies: ['Angular', 'Spring Boot', 'Oracle', 'Keycloak', 'TypeScript', 'Chart.js'],
      spineColor: '#af960bff',
      spineTextColor: '#ffffffff',
      // El repositorio de GELI es privado (GitLab): sus capturas viven aquí, en public/geli.
      // Son una selección de public/previews del repo de GELI (las de sus manuales),
      // copiadas tal cual: ya vienen en WebP a 1440x900, y a 824x1572 las del teléfono.
      galleryImages: [
        { src: 'geli/portada.webp', caption: 'Portada de GELI: se entra con la cuenta de correo institucional de la UPTC' },
        { src: 'geli/login.webp', caption: 'Inicio de sesión institucional de la UPTC, integrado con Keycloak' },
        { src: 'geli/inicio-calidad.webp', caption: 'Inicio del personal de calidad: sesiones en curso, equipos entregados no aptos o fuera de servicio y las sesiones abiertas desde hace más tiempo' },
        { src: 'geli/monitoreo-sesiones.webp', caption: 'Monitoreo en vivo de las sesiones en curso; las que llevan más de 24 horas abiertas aparecen primero y en ámbar' },
        { src: 'geli/monitoreo-equipos.webp', caption: 'Monitoreo de equipos fuera de servicio, inactivos o dados de baja, con el motivo de cada uno' },
        { src: 'geli/historial-uso.webp', caption: 'Historial y reporte de uso: filtros por fecha, estado, equipo y laboratorio, y exportación a Excel o CSV' },
        { src: 'geli/graficas.webp', caption: 'Módulo de gráficas: uso por estado de la sesión, equipo, laboratorio, usuario y horas de mayor uso' },
        { src: 'geli/permisos.webp', caption: 'Gestión de permisos de uso por laboratorio: los cambios quedan en borrador hasta guardarlos' },
        { src: 'geli/ficha-equipo.webp', caption: 'Ficha de un equipo: código interno, laboratorio, estado, última calibración y último mantenimiento' },
        { src: 'geli/inicio-autorizado.webp', caption: 'Inicio del personal autorizado: sus sesiones abiertas, los equipos que usó hace poco y accesos directos' },
        { src: 'geli/iniciar-sesion.webp', caption: 'Inicio de una nueva sesión: búsqueda entre los equipos autorizados y su disponibilidad' },
        { src: 'geli/sesiones-activas-movil.webp', caption: 'Sesiones activas en el teléfono, con aviso de las que llevan más de 24 horas abiertas' },
        { src: 'geli/accesibilidad.webp', caption: 'Panel de accesibilidad: modo de enfoque, tamaño del texto y acceso al manual de usuario' },
      ]
    },
    {
      id: '3',
      title: 'RAAADIO',
      subtitle: 'Automatización de radio para Windows',
      description: 'Automatización de radio para emisoras comunitarias e independientes: dos decks, AutoDJ, tandas de publicidad, streaming a Icecast y registro de emisión, en una sola aplicación de escritorio que funciona sin internet.',
      technologies: ['C++17', 'JUCE 8', 'SQLite', 'CMake', 'libebur128', 'Icecast'],
      spineColor: '#E67E22',
      spineTextColor: '#ECF0F1',
      repoUrl: 'https://github.com/juanitomanoplateada/raaadio',
      source: { owner: OWNER, repo: 'raaadio', branch: 'main', screenshotsDir: 'docs/screenshots/',
        cover: { path: 'Assets/about-banner.png', caption: 'Banner de RAAADIO: un loro con micrófono sobre una onda de sonido' } },
      galleryImages: [
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/Assets/about-banner.png', caption: 'Banner de RAAADIO: un loro con micrófono sobre una onda de sonido' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/main-oscuro.png', caption: 'Pantalla principal de RAAADIO en tema oscuro' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/main-claro.png', caption: 'Pantalla principal en tema claro' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/publicidad.png', caption: 'Pauta de cuñas' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/botonera.png', caption: 'Botonera' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/historial.png', caption: 'Historial de emisión' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/compacto-1366.png', caption: 'Pantalla de 1366 por 768' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/generador.png', caption: 'Generador de listas' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/ajustes-emision.png', caption: 'Ajustes de emisión' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/revision.png', caption: 'Revisión de canciones importadas' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/artistas.png', caption: 'Artistas' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/buscar-en-internet.png', caption: 'Buscar canciones en internet' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/temporales.png', caption: 'Audios temporales' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/raaadio/main/docs/screenshots/temporales-enlace.png', caption: 'Audio de un enlace de Instagram bajándose' },
      ]
    },
    {
      id: '4',
      title: 'ytaPDF',
      subtitle: 'Editor de PDF que no sale del navegador',
      description: 'Editor de PDF que funciona entero en el navegador: une, organiza, firma, censura y edita el texto original. Sin servidor, los documentos nunca salen del equipo; se instala como app y trabaja sin conexión.',
      technologies: ['Svelte 5', 'TypeScript', 'PDF.js', 'pdf-lib', 'Fabric.js 7', 'Tesseract.js', 'Vite 7'],
      spineColor: '#FF3E00',
      spineTextColor: '#FFFFFF',
      websiteUrl: 'https://ytapdf.vercel.app/',
      repoUrl: 'https://github.com/juanitomanoplateada/ytaPDF',
      source: { owner: OWNER, repo: 'ytaPDF', branch: 'main', screenshotsDir: 'public/',
        cover: { path: 'public/ytaPDF.png', caption: 'Logo de ytaPDF: un chihuahua que muerde un PDF' } },
      galleryImages: [
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/ytaPDF/main/public/ytaPDF.png', caption: 'Logo de ytaPDF: un chihuahua que muerde un PDF' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/ytaPDF/main/public/1.png', caption: 'Pantalla de inicio de ytaPDF con el botón para cargar PDF' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/ytaPDF/main/public/2.png', caption: 'Editor con la página de firmas de un contrato de ejemplo: una firma dibujada a mano y seleccionada, un nombre escrito, un sello como imagen y la fecha resaltada' },
        { src: 'https://raw.githubusercontent.com/juanitomanoplateada/ytaPDF/main/public/3.png', caption: 'Organizador con doce páginas en cuadrícula, dos de ellas seleccionadas y la barra para exportarlas, girarlas o eliminarlas' },
      ]
    }
  ];
}
