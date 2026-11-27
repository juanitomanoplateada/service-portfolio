import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BookShelfComponent } from './book-shelf.component';
import { ProjectBook } from '../../models/project-book.model';
import { ProjectGalleryService } from '../../services/project-gallery.service';

const book = (id: string, images: number, withSource = false): ProjectBook => ({
    id,
    title: `Libro ${id}`,
    subtitle: `Subtítulo ${id}`,
    description: 'Descripción',
    technologies: ['Angular'],
    spineColor: '#123456',
    spineTextColor: '#ffffff',
    galleryImages: Array.from({ length: images }, (_, i) => ({ src: `${id}/${i}.webp`, caption: `Captura ${i}` })),
    ...(withSource ? { source: { owner: 'o', repo: id, branch: 'main', screenshotsDir: 'docs/' } } : {}),
});

/** Solo lo que lee el componente de un evento táctil. */
const touch = (x: number, y: number, preventDefault = vi.fn()) =>
    ({ touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }], preventDefault }) as unknown as TouchEvent;

describe('BookShelfComponent', () => {
    let fixture: ComponentFixture<BookShelfComponent>;
    let shelf: BookShelfComponent;
    let load: ReturnType<typeof vi.fn>;

    const html = () => document.documentElement.classList;
    const press = (key: string) => shelf.handleKeyDown(new KeyboardEvent('keydown', { key }));

    async function render(books: ProjectBook[]) {
        fixture = TestBed.createComponent(BookShelfComponent);
        shelf = fixture.componentInstance;
        shelf.books = books;
        fixture.detectChanges();
        await fixture.whenStable();
    }

    beforeEach(() => {
        load = vi.fn().mockResolvedValue(null);
        TestBed.configureTestingModule({
            providers: [{ provide: ProjectGalleryService, useValue: { load } }],
        });
    });

    afterEach(() => {
        fixture?.destroy();
        html().remove('scroll-locked');
        document.body.classList.remove('header-hidden');
    });

    it('reparte los tomos en baldas de seis y pinta un lomo-botón por tomo', async () => {
        await render(Array.from({ length: 8 }, (_, i) => book(String(i), 1)));

        expect(shelf.shelves.map((s) => s.length)).toEqual([6, 2]);
        const spines = fixture.nativeElement.querySelectorAll('button.book-spine');
        expect(spines.length).toBe(8);
        expect(spines[0].getAttribute('aria-label')).toBe('Abrir Libro 0: Subtítulo 0');
    });

    it('al abrir un tomo esconde el header y bloquea el scroll; al cerrarlo, lo devuelve', async () => {
        const books = [book('a', 2), book('b', 1)];
        await render(books);

        (fixture.nativeElement.querySelector('button.book-spine') as HTMLButtonElement).click();
        await fixture.whenStable();

        expect(shelf.selectedBook).toBe(books[0]);
        expect(document.body.classList).toContain('header-hidden');
        expect(html()).toContain('scroll-locked');
        expect(fixture.nativeElement.querySelector('.project-header').textContent).toBe('Libro a');

        (fixture.nativeElement.querySelector('.close-book-btn') as HTMLButtonElement).click();

        expect(shelf.selectedBook).toBeNull();
        expect(document.body.classList).not.toContain('header-hidden');
        expect(html()).not.toContain('scroll-locked');
    });

    it('si se sale de la sección con el libro abierto, no deja la página bloqueada', async () => {
        await render([book('a', 1)]);
        shelf.selectBook(shelf.books[0]);

        fixture.destroy();

        expect(html()).not.toContain('scroll-locked');
        expect(document.body.classList).not.toContain('header-hidden');
    });

    it('recorre las capturas con las flechas sin salirse de la galería', async () => {
        await render([book('a', 3)]);
        shelf.selectBook(shelf.books[0]);
        shelf.viewImage(0);

        expect(shelf.hasPreviousImage).toBe(false);
        shelf.previousImage();
        expect(shelf.selectedIndex).toBe(0);

        press('ArrowRight');
        press('ArrowRight');
        expect(shelf.selectedImage?.caption).toBe('Captura 2');
        expect(shelf.hasNextImage).toBe(false);
        shelf.nextImage();
        expect(shelf.selectedIndex).toBe(2);

        press('ArrowLeft');
        expect(shelf.selectedIndex).toBe(1);
    });

    it('Escape cierra primero la captura y después el libro', async () => {
        await render([book('a', 2)]);
        shelf.selectBook(shelf.books[0]);
        shelf.viewImage(1);

        press('Escape');
        expect(shelf.selectedImage).toBeNull();
        expect(shelf.selectedBook).not.toBeNull();

        press('Escape');
        expect(shelf.selectedBook).toBeNull();
    });

    it('deslizar el dedo cambia de captura; un toque o un gesto vertical no', async () => {
        await render([book('a', 3)]);
        shelf.selectBook(shelf.books[0]);
        shelf.viewImage(1);

        const swipe = vi.fn();
        shelf.onTouchStart(touch(300, 400));
        shelf.onTouchEnd(touch(120, 410, swipe));
        expect(shelf.selectedIndex).toBe(2);
        expect(swipe).toHaveBeenCalled();

        shelf.onTouchStart(touch(100, 400));
        shelf.onTouchEnd(touch(300, 390));
        expect(shelf.selectedIndex).toBe(1);

        const tap = vi.fn();
        shelf.onTouchStart(touch(200, 400));
        shelf.onTouchEnd(touch(220, 400, tap));
        shelf.onTouchStart(touch(200, 200));
        shelf.onTouchEnd(touch(260, 500, tap));
        expect(shelf.selectedIndex).toBe(1);
        expect(tap).not.toHaveBeenCalled();
    });

    it('usa la galería del README cuando llega, y la de respaldo mientras tanto', async () => {
        const live = [{ src: 'https://raw.githubusercontent.com/o/r/main/docs/x.png', caption: 'Del README' }];
        load.mockResolvedValue(live);
        const books = [book('conReadme', 1, true), book('privado', 2)];

        await render(books);

        expect(load).toHaveBeenCalledTimes(1);
        expect(shelf.galleryOf(books[0])).toEqual(live);
        expect(shelf.galleryOf(books[1])).toBe(books[1].galleryImages);
    });
});
