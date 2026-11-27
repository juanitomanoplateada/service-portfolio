import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // Transición entre secciones con la View Transitions API: el navegador
      // fotografía la página que sale y anima la foto en el compositor. Antes
      // se animaban dos páginas vivas a la vez, con filter, y cada fotograma
      // se volvía a pintar entero. Donde no hay soporte, el cambio es directo.
      // El estilo de la transición está en styles.scss (::view-transition-*).
      withViewTransitions({ skipInitialTransition: true }),
      // La página entera hace scroll (ya no cada sección): al cambiar de
      // sección se vuelve arriba, y al ir atrás se recupera la posición
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
      // Las secciones se cargan aparte y se precargan en cuanto Inicio está
      // en pantalla: el primer pintado no espera a su JavaScript
      withPreloading(PreloadAllModules),
    ),
  ],
};
