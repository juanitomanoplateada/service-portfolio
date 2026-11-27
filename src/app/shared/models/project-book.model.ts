/** Una captura de la galería de un proyecto. */
export interface GalleryImage {
    /** URL de la imagen: del repositorio, o ruta en public/ si el repo es privado. */
    src: string;
    /** Pie de foto y texto alternativo. */
    caption: string;
}

/**
 * Repositorio de GitHub del que se lee la galería.
 * La galería es la lista de capturas que muestra su README, en el mismo orden
 * y con el mismo texto alternativo: lo que se cambie allí se ve aquí.
 */
export interface ProjectSource {
    owner: string;
    repo: string;
    branch: string;
    /** Carpeta del repo con las capturas. Solo cuentan las imágenes del README bajo esta ruta. */
    screenshotsDir: string;
    /** Ruta del README dentro del repo. Por defecto, README.md. */
    readme?: string;
    /**
     * Banner o logo del proyecto, del propio repo. Va primero en la galería,
     * esté o no en el README (los logos del README se descartan como capturas).
     */
    cover?: { path: string; caption: string };
}

export interface ProjectBook {
    id: string;
    title: string;
    subtitle: string;
    description: string;
    technologies: string[];
    repoUrl?: string;
    /** Sitio publicado del proyecto. */
    websiteUrl?: string;

    /** De dónde se lee la galería actualizada. Sin él, la galería es `galleryImages`. */
    source?: ProjectSource;
    /**
     * Con `source`: respaldo si no se puede leer el README (también apunta al repo).
     * Sin `source` (repositorio privado): la galería, con capturas en public/.
     */
    galleryImages: GalleryImage[];

    spineColor: string;
    spineTextColor: string;
}
