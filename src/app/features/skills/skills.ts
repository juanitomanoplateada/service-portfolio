import { Component } from '@angular/core';

interface Skill {
  name: string;
  icon: string;
  /** Color del líquido del frasco: el de la marca. */
  color: string;
  /** Logotipos apaisados (como el de Oracle) necesitan más ancho para leerse. */
  wide?: boolean;
}

interface SkillGroup {
  name: string;
  skills: Skill[];
}

/**
 * Habilidades como Vigores de Columbia: cada tecnología es un frasco en una
 * vitrina, agrupados por compartimentos. Todo a la vista, sin carrusel, y con
 * un diseño fluido que se reparte solo según el ancho (ver skills.scss).
 */
@Component({
  selector: 'app-skills',
  standalone: true,
  templateUrl: './skills.html',
  styleUrl: './skills.scss',
})
export class Skills {
  readonly groups: SkillGroup[] = [
    {
      name: 'Backend',
      skills: [
        { name: 'Java', icon: 'icons/java.svg', color: '#E76F00' },
        { name: 'Spring Boot', icon: 'icons/springboot.svg', color: '#6DB33F' },
        { name: 'Python', icon: 'icons/python.svg', color: '#3776AB' },
        { name: 'C++', icon: 'icons/cplusplus.svg', color: '#00599C' },
      ],
    },
    {
      name: 'Frontend',
      skills: [
        { name: 'Angular', icon: 'icons/angular.svg', color: '#DD0031' },
        { name: 'TypeScript', icon: 'icons/typescript.svg', color: '#3178C6' },
        { name: 'HTML', icon: 'icons/html5.svg', color: '#E34F26' },
        { name: 'SCSS', icon: 'icons/sass.svg', color: '#CD6799' },
      ],
    },
    {
      name: 'Bases de datos',
      skills: [
        { name: 'Oracle', icon: 'icons/oracle.svg', color: '#C74634', wide: true },
        { name: 'MongoDB', icon: 'icons/mongodb.svg', color: '#47A248' },
      ],
    },
    {
      name: 'DevOps y seguridad',
      skills: [
        { name: 'Docker', icon: 'icons/docker.svg', color: '#2496ED' },
        { name: 'Git', icon: 'icons/git.svg', color: '#F05032' },
        { name: 'Keycloak', icon: 'icons/keycloak.svg', color: '#008AAA' },
      ],
    },
    {
      name: 'Idiomas',
      skills: [
        { name: 'Español (Nativo)', icon: 'icons/flag-co.svg', color: '#E0A800' },
        { name: 'Inglés (B1)', icon: 'icons/flag-gb.svg', color: '#1F3A93' },
      ],
    },
  ];

  /**
   * Dos pisos fijos: lenguajes y frameworks arriba; datos, herramientas e
   * idiomas abajo. Dentro de cada piso los compartimentos se reparten solos.
   */
  readonly tiers: SkillGroup[][] = [this.groups.slice(0, 2), this.groups.slice(2)];

  /** Posición global del frasco, para escalonar la entrada de toda la vitrina. */
  order(group: SkillGroup, skillIndex: number): number {
    let n = skillIndex;
    for (const g of this.groups) {
      if (g === group) break;
      n += g.skills.length;
    }
    return n;
  }
}
