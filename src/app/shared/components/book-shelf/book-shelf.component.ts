import { Component, Input, OnInit, Renderer2, inject, HostListener, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { GalleryImage, ProjectBook } from '../../models/project-book.model';
import { ProjectGalleryService } from '../../services/project-gallery.service';

@Component({
    selector: 'app-book-shelf',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './book-shelf.component.html',
    styleUrl: './book-shelf.component.scss'
})
export class BookShelfComponent implements OnInit {
    @Input() books: ProjectBook[] = [];

    shelves: ProjectBook[][] = [];
    selectedBook: ProjectBook | null = null;
    /** Posición de la captura ampliada dentro de la galería del libro abierto. */
    selectedIndex: number | null = null;

    private renderer = inject(Renderer2);
    private document = inject(DOCUMENT);
    private galleryService = inject(ProjectGalleryService);

    /**
     * Galerías leídas de los README, por id de libro. Es una señal porque la
     * app no usa zone.js: así la plantilla se actualiza cuando llegan.
     */
    private liveGalleries = signal<Record<string, GalleryImage[]>>({});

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
        this.selectedBook = book;
        this.renderer.addClass(this.document.body, 'header-hidden');
    }

    closeInspection() {
        this.selectedBook = null;
        this.selectedIndex = null;
        this.renderer.removeClass(this.document.body, 'header-hidden');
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

    previousImage(event?: Event) {
        event?.stopPropagation();
        if (this.hasPreviousImage) this.selectedIndex = this.selectedIndex! - 1;
    }

    nextImage(event?: Event) {
        event?.stopPropagation();
        if (this.hasNextImage) this.selectedIndex = this.selectedIndex! + 1;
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
