import { Component } from '@angular/core';
import { RevealDirective } from '../../shared/directives/reveal.directive';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
})
export class Contact {
  readonly links = {
    linkedin: 'https://www.linkedin.com/in/edwin-steven-ni%C3%B1o-torres-292b01282',
    github: 'https://github.com/juanitomanoplateada',
    email: 'mailto:edwinnino.dev@gmail.com',
  };
}
