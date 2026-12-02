import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LazySrcDirective } from './lazy-src.directive';

@Component({
    imports: [LazySrcDirective],
    template: `<img [appLazySrc]="src" alt="">`,
})
class Host {
    src = 'geli/portada.webp';
}

/** Un IntersectionObserver que se controla a mano desde la prueba. */
class ManualObserver {
    static last?: ManualObserver;
    readonly options?: IntersectionObserverInit;
    disconnected = false;

    constructor(private readonly callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        this.options = options;
        ManualObserver.last = this;
    }

    observe() {
        /* La prueba decide cuándo entra en pantalla, con show() */
    }

    disconnect() {
        this.disconnected = true;
    }

    show(isIntersecting: boolean) {
        this.callback([{ isIntersecting } as IntersectionObserverEntry], this as never);
    }
}

describe('LazySrcDirective', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        ManualObserver.last = undefined;
    });

    function render() {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        return { fixture, img: fixture.nativeElement.querySelector('img') as HTMLImageElement };
    }

    it('no descarga la imagen hasta que está a punto de verse', () => {
        vi.stubGlobal('IntersectionObserver', ManualObserver);
        const { img } = render();
        const observer = ManualObserver.last!;

        expect(img.hasAttribute('src')).toBe(false);
        expect(observer.options).toEqual({ rootMargin: '300px', scrollMargin: '300px' });

        observer.show(false);
        expect(img.hasAttribute('src')).toBe(false);

        observer.show(true);
        expect(img.getAttribute('src')).toBe('geli/portada.webp');
        expect(observer.disconnected).toBe(true);
    });

    it('deja de observar si la imagen desaparece antes de verse', () => {
        vi.stubGlobal('IntersectionObserver', ManualObserver);
        const { fixture } = render();

        fixture.destroy();

        expect(ManualObserver.last!.disconnected).toBe(true);
    });

    it('sin IntersectionObserver carga la imagen enseguida', () => {
        vi.stubGlobal('IntersectionObserver', undefined);
        const { img } = render();

        expect(img.getAttribute('src')).toBe('geli/portada.webp');
    });
});
