import { Directive, ElementRef, OnDestroy, OnInit, inject, input } from '@angular/core';

/** Cuánto antes de asomar empieza a descargarse la imagen. */
const MARGIN = '300px';

/**
 * Carga diferida de una imagen: el `src` se pone cuando la imagen está a
 * punto de verse, no al crearla.
 *
 *     <img [appLazySrc]="captura.src" alt="">
 *
 * Hace lo mismo que `loading="lazy"`, pero Chrome y Edge, con el atributo
 * nativo, escriben en la consola «[Intervention] Images loaded lazily and
 * replaced with placeholders» cada vez que difieren una imagen. Las
 * miniaturas de las galerías eran las únicas imágenes diferidas del sitio.
 *
 * `scrollMargin` adelanta la carga también dentro de contenedores con scroll
 * propio (la página derecha del libro abierto); donde no se admite, la
 * imagen se carga al entrar en el contenedor.
 */
@Directive({
    selector: 'img[appLazySrc]',
})
export class LazySrcDirective implements OnInit, OnDestroy {
    readonly appLazySrc = input.required<string>();

    private readonly img = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;
    private observer?: IntersectionObserver;

    ngOnInit(): void {
        // Sin IntersectionObserver (navegadores muy antiguos, pruebas) se carga ya
        if (typeof IntersectionObserver === 'undefined') {
            this.load();
            return;
        }

        this.observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) this.load();
            },
            { rootMargin: MARGIN, scrollMargin: MARGIN } as IntersectionObserverInit,
        );
        this.observer.observe(this.img);
    }

    ngOnDestroy(): void {
        this.observer?.disconnect();
    }

    private load(): void {
        this.img.src = this.appLazySrc();
        this.observer?.disconnect();
        this.observer = undefined;
    }
}
