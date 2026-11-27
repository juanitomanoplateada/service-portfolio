import { trigger, transition, style, query, animate, group } from '@angular/animations';

/**
 * Transición entre secciones: una rasgadura al estilo de Columbia.
 * La que sale se sobreexpone y se va en sepia; la que entra llega desde
 * un fotograma quemado y se asienta.
 */
export const routeAnimations = trigger('routeAnimations', [
    transition('* <=> *', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
            style({
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%'
            })
        ], { optional: true }),
        query(':enter', [
            style({
                opacity: 0,
                transform: 'scale(1.04) translateY(-10px)',
                filter: 'sepia(0.75) brightness(1.35) contrast(1.15)'
            })
        ], { optional: true }),
        group([
            query(':leave', [
                animate('440ms cubic-bezier(0.4, 0, 1, 1)',
                    style({
                        opacity: 0,
                        transform: 'scale(0.965) translateY(8px)',
                        filter: 'brightness(1.6) sepia(1) contrast(1.2)'
                    }))
            ], { optional: true }),
            query(':enter', [
                animate('620ms cubic-bezier(0.16, 1, 0.3, 1)',
                    style({
                        opacity: 1,
                        transform: 'scale(1) translateY(0)',
                        filter: 'sepia(0) brightness(1) contrast(1)'
                    }))
            ], { optional: true })
        ])
    ])
]);
