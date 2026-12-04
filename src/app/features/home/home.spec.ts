import { TestBed } from '@angular/core/testing';
import { Home } from './home';

/** jsdom no trae IntersectionObserver: uno que da el retrato siempre por visible. */
class VisibleObserver {
    constructor(private readonly callback: IntersectionObserverCallback) {}
    observe(target: Element) {
        this.callback([{ isIntersecting: true, target } as IntersectionObserverEntry], this as never);
    }
    disconnect() {
        /* No observa nada de verdad: no hay nada que soltar */
    }
}

/**
 * Los números de un filtro o una transformación, en orden:
 * `skew(-3deg, 2deg) translate(4px)` -> [-3, 2, 4].
 */
function filterValues(css: string): number[] {
    return [...css.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
}

describe('Home: distorsión del retrato', () => {
    let hidden = false;

    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('IntersectionObserver', VisibleObserver);
        hidden = false;
        vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    /**
     * Render síncrono: con los temporizadores simulados, whenStable() esperaría
     * a un planificador que nunca llega a ejecutarse. TestBed.tick() pasa
     * también por afterNextRender, donde arranca el ciclo.
     */
    function renderPortrait() {
        const fixture = TestBed.createComponent(Home);
        fixture.detectChanges();
        TestBed.tick();
        const img: HTMLImageElement = fixture.nativeElement.querySelector('.profile-img');
        return { fixture, img };
    }

    it('a los 1 s empieza la ráfaga: sin transición, filtro y deformación al azar', () => {
        const { img } = renderPortrait();
        expect(img.style.filter).toBe('');

        vi.advanceTimersByTime(1000 + 60);

        expect(img.style.transition).toBe('none');
        expect(img.style.filter).toMatch(/^hue-rotate\(\d+deg\) saturate\(\d+%\) contrast\(\d+%\) sepia\(\d+%\) invert\((0|100)%\)$/);
        expect(img.style.transform).toMatch(/^scale\([\d.]+\) skew\(-?\d+deg, -?\d+deg\) translate\(-?\d+px\)$/);
    });

    it('tras diez fotogramas se asienta con una transición suave', () => {
        const { img } = renderPortrait();

        vi.advanceTimersByTime(1000 + 60 * 10);

        expect(img.style.transition).toBe('filter 0.5s ease, transform 0.5s ease');
        expect(img.style.transform).toBe('scale(1) skew(0deg)');
        const [hue, sat, cont, sepia, invert] = filterValues(img.style.filter);
        expect(hue).toBeGreaterThanOrEqual(0);
        expect(hue).toBeLessThan(360);
        expect(sat).toBeGreaterThanOrEqual(50);
        expect(sat).toBeLessThan(250);
        expect(cont).toBeGreaterThanOrEqual(100);
        expect(cont).toBeLessThan(150);
        expect(sepia).toBeLessThan(50);
        expect(invert).toBe(0);
    });

    it('la deformación de la ráfaga se queda dentro de sus márgenes', () => {
        const { img } = renderPortrait();
        vi.advanceTimersByTime(1000);

        for (let frame = 0; frame < 9; frame++) {
            vi.advanceTimersByTime(60);
            const [scale, skewX, skewY, translateX] = filterValues(img.style.transform);
            expect(scale).toBeGreaterThanOrEqual(0.9);
            expect(scale).toBeLessThan(1.1);
            expect(Math.abs(skewX)).toBeLessThanOrEqual(10);
            expect(Math.abs(skewY)).toBeLessThanOrEqual(5);
            expect(Math.abs(translateX)).toBeLessThanOrEqual(5);
        }
    });

    it('la siguiente ráfaga llega entre 1 y 3 s después de empezar la anterior', () => {
        const { img } = renderPortrait();
        vi.advanceTimersByTime(1000 + 60);
        const firstBurst = Date.now();
        vi.advanceTimersByTime(60 * 9);
        expect(img.style.transition).not.toBe('none');

        // El intervalo es al azar: se avanza de 10 en 10 ms hasta la siguiente
        while (img.style.transition !== 'none' && Date.now() - firstBurst < 5000) {
            vi.advanceTimersByTime(10);
        }

        const gap = Date.now() - firstBurst;
        expect(gap).toBeGreaterThanOrEqual(1000);
        expect(gap).toBeLessThan(3000 + 10);
    });

    it('con la pestaña oculta no pinta nada, pero sigue el ciclo', () => {
        hidden = true;
        const { img } = renderPortrait();

        vi.advanceTimersByTime(1000 + 60 * 10);
        expect(img.style.filter).toBe('');

        hidden = false;
        vi.advanceTimersByTime(3000 + 60 * 10);
        expect(img.style.filter).not.toBe('');
    });

    it('al salir de Inicio no deja temporizadores vivos', () => {
        const { fixture } = renderPortrait();
        vi.advanceTimersByTime(1000 + 60 * 3);
        expect(vi.getTimerCount()).toBeGreaterThan(0);

        fixture.destroy();

        expect(vi.getTimerCount()).toBe(0);
    });
});

describe('Home: hoja de vida', () => {
    it('ofrece descargar el PDF con un nombre de archivo claro', () => {
        vi.stubGlobal('IntersectionObserver', VisibleObserver);
        const fixture = TestBed.createComponent(Home);
        fixture.detectChanges();

        const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.portrait a.cv-plaque');

        expect(link.getAttribute('href')).toBe('cv/Edwin-Nino-Torres-CV.pdf');
        expect(link.getAttribute('download')).toBe('Edwin-Nino-Torres-CV.pdf');
        expect(link.textContent).toContain('Hoja de vida');
        expect(link.textContent).toContain('Descargar PDF');
        vi.unstubAllGlobals();
    });
});
