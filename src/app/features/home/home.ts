import { Component, DestroyRef, ElementRef, afterNextRender, inject, viewChild } from '@angular/core';
import { RevealDirective } from '../../shared/directives/reveal.directive';

/**
 * Un número en [0, 1), como Math.random(). Para un efecto visual bastaría
 * Math.random, pero SonarQube marca cada llamada como punto sensible (S2245);
 * con el generador del sistema no hay nada que revisar y, para unas decenas
 * de números por segundo, cuesta lo mismo.
 */
const randomWord = new Uint32Array(1);
function random(): number {
    crypto.getRandomValues(randomWord);
    return randomWord[0] / 2 ** 32;
}

/**
 * Inicio. El retrato tiene la distorsión de Ramirez: cada 1-3 s, diez
 * fotogramas de filtro y deformación al azar y luego se asienta.
 *
 * El efecto es el mismo de siempre; cambia cómo se aplica:
 *  - Se escribe el estilo directamente en la imagen, sin pasar por la
 *    detección de cambios de Angular en cada uno de los diez fotogramas.
 *  - La imagen va en su propia capa (will-change en home.scss), así que
 *    cambiar filter y transform no obliga a repintar el panel de papel.
 *  - Si la pestaña está oculta o el retrato fuera de pantalla, el ciclo
 *    sigue contando pero no pinta nada.
 */
@Component({
    selector: 'app-home',
    imports: [RevealDirective],
    templateUrl: './home.html',
    styleUrl: './home.scss',
})
export class Home {
    private readonly portrait = viewChild.required<ElementRef<HTMLImageElement>>('portrait');
    private readonly destroyRef = inject(DestroyRef);

    private cycleTimer: ReturnType<typeof setTimeout> | undefined;
    private flickerTimer: ReturnType<typeof setInterval> | undefined;
    private onScreen = true;

    constructor() {
        afterNextRender(() => {
            const img = this.portrait().nativeElement;

            const observer = new IntersectionObserver(([entry]) => {
                this.onScreen = entry.isIntersecting;
            });
            observer.observe(img);

            this.destroyRef.onDestroy(() => {
                observer.disconnect();
                clearTimeout(this.cycleTimer);
                clearInterval(this.flickerTimer);
            });

            this.loopTear(img, 1000);
        });
    }

    private loopTear(img: HTMLImageElement, initialDelay?: number): void {
        const randomDelay = initialDelay ?? (Math.floor(random() * 2000) + 1000);

        this.cycleTimer = setTimeout(() => {
            if (this.onScreen && !img.ownerDocument.hidden) {
                this.triggerTearSequence(img);
            }
            this.loopTear(img);
        }, randomDelay);
    }

    private triggerTearSequence(img: HTMLImageElement): void {
        clearInterval(this.flickerTimer);
        let flickers = 0;
        const maxFlickers = 10;

        this.flickerTimer = setInterval(() => {
            img.style.transition = 'none';
            img.style.filter = this.generateRandomFilter(true);
            img.style.transform = this.generateRandomTransform();
            flickers++;

            if (flickers >= maxFlickers) {
                clearInterval(this.flickerTimer);
                this.setStableReality(img);
            }
        }, 60);
    }

    private setStableReality(img: HTMLImageElement): void {
        img.style.transition = 'filter 0.5s ease, transform 0.5s ease';
        img.style.filter = this.generateRandomFilter(false);
        img.style.transform = 'scale(1) skew(0deg)';
    }

    private generateRandomFilter(aggressive: boolean): string {
        const hue = Math.floor(random() * 360);
        const sat = aggressive ? Math.floor(random() * 500) : Math.floor(random() * 200) + 50;
        const cont = aggressive ? Math.floor(random() * 200) + 100 : Math.floor(random() * 50) + 100;
        const sepia = aggressive ? Math.floor(random() * 100) : Math.floor(random() * 50);
        const invert = aggressive && random() > 0.7 ? 100 : 0;

        return `hue-rotate(${hue}deg) saturate(${sat}%) contrast(${cont}%) sepia(${sepia}%) invert(${invert}%)`;
    }

    private generateRandomTransform(): string {
        const scale = 0.9 + random() * 0.2;
        const skewX = Math.floor(random() * 20) - 10;
        const skewY = Math.floor(random() * 10) - 5;
        const translateX = Math.floor(random() * 10) - 5;
        return `scale(${scale}) skew(${skewX}deg, ${skewY}deg) translate(${translateX}px)`;
    }
}
