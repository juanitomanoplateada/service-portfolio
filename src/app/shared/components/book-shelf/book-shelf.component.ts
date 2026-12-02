import { Component, Input, OnDestroy, OnInit, Renderer2, inject, HostListener, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { GalleryImage, ProjectBook } from '../../models/project-book.model';
import { ProjectGalleryService } from '../../services/project-gallery.service';
import { LazySrcDirective } from '../../directives/lazy-src.directive';

@Component({
    selector: 'app-book-shelf',
    standalone: true,
    imports: [CommonModule, LazySrcDirective],
    templateUrl: './book-shelf.component.html',
    styleUrl: './book-shelf.component.scss'
})
export class BookShelfComponent implements OnInit, OnDestroy {
    @Input() books: ProjectBook[] = [];

    shelves: ProjectBook[][] = [];
    selectedBook: ProjectBook | null = null;
    /** Posición de la captura ampliada dentro de la galería del libro abierto. */
    selectedIndex: number | null = null;

    private readonly renderer = inject(Renderer2);
    private readonly document = inject(DOCUMENT);
    private readonly galleryService = inject(ProjectGalleryService);

    /**
     * Galerías leídas de los README, por id de libro. Es una señal porque la
     * app no usa zone.js: así la plantilla se actualiza cuando llegan.
     */
    private readonly liveGalleries = signal<Record<string, GalleryImage[]>>({});

    ngOnInit() {
        this.organizeShelves();
        this.loadGalleries();
    }

    organizeShelves() {
        const shelfSize = 6;
        this.shelves = [];
        for (let i = 0; i < this.books.length; i += shelfSize) {
            this.shelves.push(this.books.slice(i, i + shelfSize));
        }
    }

    /** Pide los README al entrar en la sección, antes de que se abra ningún libro. */
    private loadGalleries() {
        for (const book of this.books) {
            if (!book.source) continue;
            this.galleryService.load(book.source).then((images) => {
                if (images) this.liveGalleries.update((all) => ({ ...all, [book.id]: images }));
            });
        }
    }

    /** La galería del README si ya llegó; si no, la de respaldo. */
    galleryOf(book: ProjectBook): GalleryImage[] {
        return this.liveGalleries()[book.id] ?? book.galleryImages;
    }

    selectBook(book: ProjectBook) {
        if (this.selectedBook === book) return;
        this.selectedBook = book;
        this.renderer.addClass(this.document.body, 'header-hidden');
        // La página de fondo no se desplaza mientras el libro está abierto
        this.renderer.addClass(this.document.documentElement, 'scroll-locked');
    }

    closeInspection() {
        this.selectedBook = null;
        this.selectedIndex = null;
        this.unlockPage();
    }

    ngOnDestroy() {
        // Si se navega con el libro abierto (atrás del navegador), no dejar
        // la página bloqueada ni el header escondido
        this.unlockPage();
    }

    private unlockPage() {
        this.renderer.removeClass(this.document.body, 'header-hidden');
        this.renderer.removeClass(this.document.documentElement, 'scroll-locked');
    }

    get selectedImage(): GalleryImage | null {
        if (!this.selectedBook || this.selectedIndex === null) return null;
        return this.galleryOf(this.selectedBook)[this.selectedIndex] ?? null;
    }

    viewImage(index: number) {
        this.selectedIndex = index;
    }

    closeImageView() {
        this.selectedIndex = null;
    }

    get hasPreviousImage(): boolean {
        return this.selectedIndex !== null && this.selectedIndex > 0;
    }

    get hasNextImage(): boolean {
        if (!this.selectedBook || this.selectedIndex === null) return false;
        return this.selectedIndex < this.galleryOf(this.selectedBook).length - 1;
    }

    previousImage() {
        if (this.hasPreviousImage) this.selectedIndex = this.selectedIndex! - 1;
    }

    nextImage() {
        if (this.hasNextImage) this.selectedIndex = this.selectedIndex! + 1;
    }

    /* Deslizar el dedo en el visor cambia de captura */
    private touchStartX: number | null = null;
    private touchStartY = 0;

    onTouchStart(event: TouchEvent) {
        const t = event.touches[0];
        this.touchStartX = event.touches.length === 1 ? t.clientX : null;
        this.touchStartY = t.clientY;
    }

    onTouchEnd(event: TouchEvent) {
        if (this.touchStartX === null) return;
        const t = event.changedTouches[0];
        const dx = t.clientX - this.touchStartX;
        const dy = t.clientY - this.touchStartY;
        this.touchStartX = null;
        // Horizontal y con recorrido suficiente: no confundirlo con un toque
        if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
        event.preventDefault();
        if (dx < 0) this.nextImage();
        else this.previousImage();
    }

    @HostListener('window:keydown', ['$event'])
    handleKeyDown(event: KeyboardEvent) {
        if (this.selectedImage) {
            if (event.key === 'ArrowLeft') {
                this.previousImage();
            } else if (event.key === 'ArrowRight') {
                this.nextImage();
            } else if (event.key === 'Escape') {
                this.closeImageView();
            }
        } else if (this.selectedBook && event.key === 'Escape') {
            this.closeInspection();
        }
    }
}
