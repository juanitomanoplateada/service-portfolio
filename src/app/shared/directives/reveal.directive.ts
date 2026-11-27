import {
    AfterViewInit,
    Directive,
    ElementRef,
    Input,
    OnDestroy,
    OnInit,
    PLATFORM_ID,
    Renderer2,
    RendererStyleFlags2,
    inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type RevealVariant = 'up' | 'down' | 'left' | 'right' | 'zoom' | 'tilt';

/** Red de seguridad: si el observador nunca dispara, el contenido aparece igual. */
const FALLBACK_MS = 1400;

/**
 * Entrada por scroll. Marca el elemento con `.reveal` + variante y le añade
 * `.is-revealed` cuando entra en pantalla; el resto lo resuelve el CSS global.
 *
 * Las clases se aplican en ngOnInit, antes del primer pintado, para que no se
 * vea el contenido un instante antes de ocultarse. El observador se desconecta
 * al revelar, así no queda trabajo vivo el resto de la sesión.
 */
@Directive({
    selector: '[appReveal]',
    standalone: true,
})
export class RevealDirective implements OnInit, AfterViewInit, OnDestroy {
    /** Dirección de la entrada. */
    @Input('appReveal') variant: RevealVariant | '' = 'up';

    /** Retardo en milisegundos, para escalonar grupos de elementos. */
    @Input() revealDelay = 0;

    private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private observer?: IntersectionObserver;
    private fallback?: ReturnType<typeof setTimeout>;
    private enabled = false;

    ngOnInit(): void {
        // Sin navegador (o sin soporte) el contenido se queda visible tal cual.
        this.enabled = this.isBrowser && typeof IntersectionObserver !== 'undefined';
        if (!this.enabled) return;

        const node = this.el.nativeElement;
        this.renderer.addClass(node, 'reveal');
        this.renderer.addClass(node, `reveal--${this.variant || 'up'}`);
        if (this.revealDelay) {
            // DashCase: sin la marca, Renderer2 asigna style['--reveal-delay'],
            // que el navegador ignora, y el escalonado no llegaba a aplicarse
            this.renderer.setStyle(node, '--reveal-delay', `${this.revealDelay}ms`, RendererStyleFlags2.DashCase);
        }
    }

    ngAfterViewInit(): void {
        if (!this.enabled) return;

        this.observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    this.reveal();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
        );

        this.observer.observe(this.el.nativeElement);
        this.fallback = setTimeout(() => this.reveal(), FALLBACK_MS);
    }

    ngOnDestroy(): void {
        this.cleanUp();
    }

    private reveal(): void {
        this.renderer.addClass(this.el.nativeElement, 'is-revealed');
        this.cleanUp();
    }

    private cleanUp(): void {
        this.observer?.disconnect();
        this.observer = undefined;
        if (this.fallback) clearTimeout(this.fallback);
        this.fallback = undefined;
    }
}
