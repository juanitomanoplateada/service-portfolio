import { Injectable } from '@angular/core';
import { GalleryImage, ProjectSource } from '../models/project-book.model';
import { buildGallery, rawUrl } from '../utils/readme-screenshots';

/** Pasado este tiempo se usa la galería de respaldo. */
const TIMEOUT_MS = 6000;

/**
 * Lee la galería de cada proyecto desde el README de su repositorio.
 *
 * Usa raw.githubusercontent.com y no la API de GitHub: no tiene el límite de
 * 60 peticiones por hora de la API sin autenticar y responde con CORS abierto.
 * Cada README se pide una vez por sesión; si falla, se olvida el intento para
 * reintentarlo en la siguiente visita a Desarrollos.
 */
@Injectable({ providedIn: 'root' })
export class ProjectGalleryService {
    private readonly cache = new Map<string, Promise<GalleryImage[] | null>>();

    /** Banner y capturas del README, o null si no se pudo leer o no hay nada que mostrar. */
    load(source: ProjectSource): Promise<GalleryImage[] | null> {
        const key = `${source.owner}/${source.repo}@${source.branch}`;
        let pending = this.cache.get(key);
        if (!pending) {
            pending = this.fetchReadme(source)
                .then((markdown) => {
                    const images = buildGallery(markdown, source);
                    return images.length ? images : null;
                })
                .catch(() => {
                    this.cache.delete(key);
                    return null;
                });
            this.cache.set(key, pending);
        }
        return pending;
    }

    private async fetchReadme(source: ProjectSource): Promise<string> {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            const res = await fetch(rawUrl(source, source.readme ?? 'README.md'), {
                signal: controller.signal,
            });
            if (!res.ok) throw new Error(`README ${source.repo}: HTTP ${res.status}`);
            return await res.text();
        } finally {
            clearTimeout(timer);
        }
    }
}
