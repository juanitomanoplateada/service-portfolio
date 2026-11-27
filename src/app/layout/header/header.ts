import { Component, DOCUMENT, DestroyRef, ElementRef, afterNextRender, effect, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavLink {
  path: string;
  label: string;
}

/** Recorrido mínimo antes de esconder o mostrar la barra: ignora temblores del dedo. */
const SCROLL_SLOP = 8;

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  host: {
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class Header {
  readonly links: NavLink[] = [
    { path: '/', label: 'Inicio' },
    { path: '/projects', label: 'Mis Proyectos' },
    { path: '/skills', label: 'Competencias' },
    { path: '/experience', label: 'Trayectoria' },
    { path: '/contact', label: 'Contacto' },
  ];

  readonly isMenuOpen = signal(false);

  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Con el menú abierto la página de fondo no se desplaza
    effect(() => {
      this.document.documentElement.classList.toggle('scroll-locked', this.isMenuOpen());
    });
    afterNextRender(() => this.tuckOnScroll());
  }

  toggleMenu() {
    this.isMenuOpen.update((open) => !open);
  }

  closeMenu() {
    this.isMenuOpen.set(false);
  }

  /**
   * En el móvil la barra se esconde al bajar y vuelve al subir: 60 px más de
   * pantalla para leer. El listener es pasivo y va fuera de Angular (sin
   * detección de cambios por cada evento de scroll); como mucho una lectura
   * de scrollY por fotograma, y solo se toca una clase cuando cambia.
   */
  private tuckOnScroll() {
    const win = this.document.defaultView;
    if (!win) return;

    const mobile = win.matchMedia('(max-width: 768px)');
    const el = this.host.nativeElement;
    let lastY = win.scrollY;
    let tucked = false;
    let queued = false;

    const update = () => {
      queued = false;
      const y = win.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) < SCROLL_SLOP && y > 0) return;
      lastY = y;

      const hide = mobile.matches && !this.isMenuOpen() && dy > 0 && y > 120;
      if (hide !== tucked) {
        tucked = hide;
        el.classList.toggle('is-tucked', hide);
      }
    };

    const onScroll = () => {
      if (queued) return;
      queued = true;
      win.requestAnimationFrame(update);
    };

    win.addEventListener('scroll', onScroll, { passive: true });
    this.destroyRef.onDestroy(() => win.removeEventListener('scroll', onScroll));
  }
}
