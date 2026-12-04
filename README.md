# Portafolio de servicios

Portafolio de **Edwin Steven Niño Torres**, Ingeniero de Sistemas y Computación (UPTC) y desarrollador full stack. Es una aplicación en **Angular 21** con la estética art déco de Columbia: papel envejecido, latón, madera y cielos. En una sola página muestra los proyectos, las competencias, la trayectoria profesional y los datos de contacto.

[![Demo en Vercel](https://img.shields.io/badge/demo-vercel-%23000000?style=for-the-badge&logo=vercel&logoColor=white)](https://edwinnino-service-portfolio.vercel.app/)

## Demo en vivo

[https://edwinnino-service-portfolio.vercel.app/](https://edwinnino-service-portfolio.vercel.app/)

## Secciones

- **Inicio**: presentación con retrato enmarcado, firma y un botón para descargar la hoja de vida en PDF. El retrato tiene la «distorsión de Ramirez»: cada pocos segundos parpadea con filtros y deformaciones al azar.
- **Mis Proyectos**: una estantería con un tomo por proyecto. Cada libro abierto trae un resumen, las tecnologías, los enlaces al sitio y al repositorio, y una galería de capturas con visor; en el móvil se pasa de captura deslizando el dedo. La galería se lee del README de cada repositorio en GitHub, con sus imágenes, en su orden y con su texto alternativo. Si GitHub no responde, o el repositorio es privado (GELI), se usa la galería que viene en el código.
- **Competencias**: una vitrina de frascos, uno por tecnología, agrupados por categoría.
- **Trayectoria**: una línea de tiempo con cada puesto. El detalle se despliega, y la duración se calcula a partir de las fechas, así que «actualidad» nunca queda desfasada.
- **Contacto**: enlaces a LinkedIn, GitHub y correo.

## Rendimiento y móvil

El sitio está pensado para ir fluido en un teléfono de gama media:

- **Transiciones entre secciones** con la View Transitions API: el navegador anima una foto de cada página en la GPU, sin repintar. Donde no hay soporte, el cambio es directo.
- **Scroll de la página entera** (no de cada sección), con alturas en `svh`. Así la barra del navegador móvil se esconde y no tapa el final de las secciones.
- **Sin efectos caros en el móvil**: la capa de grano con `mix-blend-mode` solo se activa en escritorio con ratón. Las nubes, la lámpara y el hueco del ascensor se quedan quietos en pantallas táctiles, y las entradas animan solo `transform` y `opacity`.
- **Carga diferida**: Inicio viene en el paquete inicial y el resto de secciones se precargan en segundo plano.
- **Imágenes en WebP** al tamaño en que se muestran, y **fuentes servidas desde el propio sitio** (paquetes `@fontsource`), sin peticiones a Google Fonts.
- **Header para el móvil**: muestra el nombre y un menú que cae debajo de la barra, y se esconde al bajar.
- **Movimiento reducido**: se respeta `prefers-reduced-motion`.

## Stack tecnológico

| | |
|---|---|
| Framework | [Angular](https://angular.dev/) 21: componentes standalone, signals y sin zone.js |
| Lenguaje | [TypeScript](https://www.typescriptlang.org/) 5.9 |
| Estilos | SCSS, con texturas horneadas a WebP |
| Fuentes | Cinzel, Playfair Display, Rye y Mrs Saint Delafield (`@fontsource`) |
| Pruebas | [Vitest](https://vitest.dev/) con jsdom, y cobertura con `@vitest/coverage-v8` |
| Calidad | ESLint (`angular-eslint`) y SonarQube |
| Despliegue | Vercel |

## Requisitos

- Node.js 20.19+, 22.12+ o 24+
- npm
- Google Chrome o Microsoft Edge, solo para regenerar texturas e imágenes (ver más abajo)

## Instalación

```bash
git clone https://github.com/juanitomanoplateada/service-portfolio.git
cd service-portfolio
npm install
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm start` | Servidor de desarrollo en `http://localhost:4200/`, con recarga automática |
| `npm run build` | Compilación de producción en `dist/service-portfolio/` |
| `npm run watch` | Compilación de desarrollo que se repite al guardar |
| `npm test` | Pruebas unitarias con Vitest |
| `npm run test:coverage` | Pruebas con informe de cobertura en `coverage/service-portfolio/` |
| `npm run lint` | ESLint sobre el código y las plantillas |
| `npm run sonar` | Pruebas con cobertura y, después, análisis de SonarQube |
| `npm run sonar:scan` | Solo el análisis de SonarQube, con la cobertura ya generada |
| `npm run bake:textures` | Hornea las texturas de `design/textures/*.svg` a WebP en `public/textures/` |
| `npm run optimize:images` | Convierte las imágenes de `design/images/` a WebP en `public/` |
| `npm run build:cv` | Genera el PDF de la hoja de vida desde `design/cv/` en `public/cv/` |

### Probarlo en el teléfono

Con el teléfono en la misma red wifi que el equipo:

```bash
npm start -- --host 0.0.0.0
```

Después abre `http://<IP-del-equipo>:4200` en el teléfono.

## Calidad con SonarQube

El análisis se hace contra un SonarQube local (por ejemplo en Docker, en `http://localhost:9000`). La configuración está en `sonar-project.properties`, en la raíz. **Ese archivo no se versiona** (está en `.gitignore`) porque lleva el token de análisis. Para crearlo en otro equipo:

```properties
sonar.projectKey=service-portfolio
sonar.projectName=service-portfolio
sonar.host.url=http://localhost:9000
sonar.token=<token de análisis, de tipo sqa_>
sonar.sourceEncoding=UTF-8
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.spec.ts
sonar.exclusions=**/*.spec.ts
sonar.coverage.exclusions=src/main.ts
sonar.javascript.lcov.reportPaths=coverage/service-portfolio/lcov.info
```

Después ejecuta `npm run sonar`.

## Hoja de vida

El botón de Inicio descarga `public/cv/Edwin-Nino-Torres-CV.pdf`. Ese PDF no se edita a mano: se genera desde `design/cv/cv.html` y `cv.css` con `npm run build:cv`, que lo imprime con Chrome sin interfaz.

Sigue el formato Harvard (una página carta, una columna, serif, secciones Perfil, Educación, Experiencia, Proyectos y Habilidades) y está pensado para que lo lean bien tanto personas como sistemas de selección (ATS) y modelos de IA:

- Texto real y seleccionable, en orden de lectura, sin tablas, columnas, iconos ni encabezados o pies de página.
- Sin ligaduras tipográficas ni palabras partidas con guion, que hacen que una palabra clave deje de coincidir.
- PDF etiquetado, con la fuente (EB Garamond) incrustada y los enlaces activos.
- Fechas con el mes completo y viñetas que empiezan por un verbo de acción y dan la cifra cuando la hay.

Para cambiar el contenido, edita `cv.html` (al abrirlo en el navegador se ve la hoja carta tal como saldrá), y luego ejecuta `npm run build:cv`. El script avisa si el CV pasa de una página. La experiencia del CV no se toma automáticamente de la sección Trayectoria: si cambia una, hay que actualizar la otra.

## Recursos gráficos

Las fuentes editables viven en `design/`, y lo que se publica, ya convertido, en `public/`:

- **Texturas** (`design/textures/*.svg`): papel, madera, cuero, metal, lino, grano y nubes, generadas con filtros SVG. Un `feTurbulence` se recalcula en cada pintado, por eso se hornean a WebP con `npm run bake:textures`.
- **Retrato** (`design/images/raaa.png`): `npm run optimize:images` lo reduce al tamaño en que se muestra y lo pasa a WebP; también genera el favicon y el icono de inicio de iOS.

Los dos scripts rasterizan con Chrome sin interfaz. Si no lo encuentran, indica la ruta con la variable `CHROME_PATH`.

Las **capturas de GELI** (`public/geli/`) no pasan por ningún script. El repositorio de GELI es privado, así que no se pueden leer de su README como las de los demás proyectos. Son una selección de las que publica en `public/previews/` para sus manuales, que ya vienen en WebP (1440×900 en escritorio y 824×1572 en el teléfono), y se copian tal cual. Para cambiarlas, se reemplazan los archivos y se actualiza la lista de GELI en `src/app/features/projects/projects.ts`.

## Estructura del proyecto

```
design/
├── cv/                     # Hoja de vida en HTML y CSS (fuente del PDF)
├── images/                 # Original del retrato
└── textures/               # Texturas fuente en SVG
public/                     # Lo que se sirve tal cual: texturas, iconos, imágenes y el PDF del CV
scripts/
├── bake-textures.mjs       # SVG -> WebP (texturas)
├── build-cv.mjs            # HTML -> PDF (hoja de vida)
├── find-chrome.mjs         # Ruta de Chrome para los tres scripts
└── optimize-images.mjs     # PNG -> WebP (retrato e iconos)
src/
├── app/
│   ├── features/           # Secciones: home, projects, skills, experience, contact
│   ├── layout/             # Header y diseño principal
│   ├── shared/
│   │   ├── components/     # Estantería de proyectos (book-shelf)
│   │   ├── directives/     # appReveal: entradas al hacer scroll
│   │   ├── models/         # Tipos de proyecto y galería
│   │   ├── services/       # Lectura de galerías desde los README de GitHub
│   │   └── utils/          # Extracción de capturas de un README
│   ├── app.config.ts       # Router: transiciones, scroll y precarga
│   └── app.routes.ts       # Rutas, con carga diferida
├── index.html
├── main.ts
└── styles.scss             # Paleta, tipografía, transiciones y utilidades globales
```

<div align="center">

---

## Constantes y Variables

> "Siempre hay un faro, siempre hay un hombre, siempre hay una ciudad."

![Songbird](public/songbird_poster.png)

---

**Desarrollado en los cielos de Columbia por RAAA**

*¿Quién sabe lo que el futuro nos depara?*

</div>
