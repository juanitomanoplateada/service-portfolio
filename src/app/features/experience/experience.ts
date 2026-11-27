import { Component } from '@angular/core';
import { RevealDirective } from '../../shared/directives/reveal.directive';

interface MonthYear {
    year: number;
    /** 1 = enero */
    month: number;
}

interface Highlight {
    area: string;
    text: string;
}

interface ExperienceItem {
    id: string;
    role: string;
    company: string;
    contract: string;
    start: MonthYear;
    /** Sin fecha de fin: puesto actual. */
    end?: MonthYear;
    location: string;
    modality?: string;
    summary: string;
    context?: string;
    highlights: Highlight[];
    result?: string;
    stack: string[];
    side: 'left' | 'right';
}

const MONTHS = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];

/*
 * Contenido tomado del perfil de LinkedIn (noviembre de 2026).
 * Las duraciones se calculan a partir de las fechas, contando ambos meses
 * como hace LinkedIn, así que "actualidad" no se queda desfasada.
 */
@Component({
    selector: 'app-experience',
    standalone: true,
    imports: [RevealDirective],
    templateUrl: './experience.html',
    styleUrl: './experience.scss'
})
export class Experience {
    experienceList: ExperienceItem[] = [
        {
            id: 'uptc',
            role: 'Desarrollador Full Stack',
            company: 'Universidad Pedagógica y Tecnológica de Colombia',
            contract: 'Contrato temporal',
            start: { year: 2026, month: 1 },
            location: 'Tunja, Boyacá',
            modality: 'Presencial',
            summary: 'Desarrollo y mantenimiento de sistemas de información institucionales de la UPTC.',
            highlights: [
                { area: 'Backend', text: 'Servicios REST en Java y Spring Boot, con validación de entrada, manejo centralizado de errores y endpoints documentados.' },
                { area: 'Frontend', text: 'Interfaces en Angular.' },
                { area: 'Datos', text: 'Modelado y consultas SQL sobre bases de datos corporativas.' },
                { area: 'Integración', text: 'Comunicación entre plataformas institucionales, siguiendo los lineamientos de la DTIC.' },
                { area: 'Calidad y continuidad', text: 'Análisis estático con SonarQube, atención de deuda técnica y mantenimiento correctivo y evolutivo de servicios en operación.' },
            ],
            stack: ['Java', 'Spring Boot', 'Angular', 'SQL', 'SonarQube'],
            side: 'left'
        },
        {
            id: 'incitema',
            role: 'Practicante',
            company: 'INCITEMA · UPTC',
            contract: 'Contrato de formación',
            start: { year: 2026, month: 3 },
            end: { year: 2026, month: 9 },
            location: 'Tunja, Boyacá',
            summary: 'Consolidación de GELI, el sistema de gestión de equipos de laboratorio del INCITEMA. Tomé un prototipo académico construido en equipo y lo llevé, en solitario, a una solución entregada y adecuada a los lineamientos técnicos de la UPTC.',
            context: 'El INCITEMA sostiene acreditación ISO/IEC 17025:2017 ante el ONAC. El uso de los equipos se registraba en formularios de Google independientes por laboratorio: información fragmentada, sin registro continuo de sesiones y sin garantía de identidad del responsable.',
            highlights: [
                { area: 'Base de datos', text: 'Rediseñé el esquema Oracle para migrarlo del contenedor 21c XE del prototipo a la instancia 12c institucional: 50 tablas, 110 llaves foráneas, 56 índices y 45 disparadores de auditoría sobre 36 tablas de historial, más una suite de 65 casos de prueba que detecta regresiones.' },
                { area: 'Backend (Spring Boot · Java 21)', text: 'Reestructuré el servicio en capas y expuse 71 puntos de acceso en 15 controladores, documentados con OpenAPI. Cargar el inventario real —269 equipos— reveló cuellos de botella que los datos sintéticos ocultaban: los resolví con caché de vigencia diferenciada por tipo de dato, paginación por fragmento que evita la consulta de conteo sobre la tabla de mayor volumen y consultas concurrentes en el monitoreo.' },
                { area: 'Frontend (Angular 21)', text: 'Llevé la SPA a 51 vistas, 49 con carga diferida, sobre una biblioteca de componentes y directivas base que eliminan la duplicación entre módulos. Accesibilidad conforme a WCAG 2.1 nivel AA.' },
                { area: 'Adecuación institucional', text: 'Integré la autenticación con el Keycloak de la UPTC mediante OAuth 2.0 y OIDC con PKCE, eliminando la gestión local de credenciales. Coordiné con la DTIC el ajuste a los lineamientos técnicos de la universidad y dejé operativa la integración continua sobre GitLab y Jenkins, con análisis estático en SonarQube.' },
                { area: 'Documentación y entrega', text: 'Elaboré la documentación técnica y los manuales de usuario por rol, y realicé las sesiones de capacitación y la entrega formal al Área de Calidad del INCITEMA.' },
            ],
            stack: ['Oracle', 'Spring Boot', 'Java 21', 'Angular 21', 'Keycloak', 'GitLab', 'Jenkins', 'SonarQube'],
            side: 'right'
        },
        {
            id: 'lanceros',
            role: 'Desarrollador Full Stack',
            company: 'Emisora Comunitaria Lanceros Stereo 94.1 FM',
            contract: 'Profesional independiente',
            start: { year: 2025, month: 1 },
            end: { year: 2025, month: 12 },
            location: 'Tuta, Boyacá',
            summary: 'Responsable de la infraestructura digital de una emisora comunitaria FM: diseño, desarrollo y operación de los sistemas que llevaron la señal de 94.1 FM a internet. La cadena sigue en operación.',
            highlights: [
                { area: 'Infraestructura de transmisión', text: 'Configuré e integré la cadena completa de radiodifusión digital: captura del audio de consola con BUTT, emisión sobre Icecast y distribución mediante Zeno Media, con disponibilidad continua de la señal en línea.' },
                { area: 'Backend y APIs', text: 'Desarrollé en Python y Flask el servicio que procesa los registros diarios de emisión y expone por HTTP la canción al aire. El codificador consulta esa API e inyecta el metadato en el momento de codificar, de modo que audio y título lleguen sincronizados al oyente pese a viajar por rutas distintas y con latencias distintas.' },
                { area: 'Frontend', text: 'Construí el portal web de la emisora en Angular y TypeScript: reproducción en vivo, metadatos en tiempo real por Server-Sent Events, visualizador sincronizado con el estado del stream y diseño adaptativo para la audiencia móvil.' },
                { area: 'Operación', text: 'Sostuve los sistemas en funcionamiento durante el año, resolviendo caídas de señal, rotación de credenciales del proveedor de streaming y ajustes sobre hardware y conectividad limitados.' },
            ],
            result: 'La emisora pasó de operar únicamente en FM a tener transmisión en línea permanente, alcanzando a la audiencia fuera del área de cobertura de la señal.',
            stack: ['Python', 'Flask', 'Angular', 'TypeScript', 'Icecast', 'BUTT', 'Zeno Media', 'Vercel', 'SSE'],
            side: 'left'
        }
    ];

    /** "Contrato temporal · Tunja, Boyacá · Presencial" */
    meta(item: ExperienceItem): string {
        return [item.contract, item.location, item.modality].filter(Boolean).join(' · ');
    }

    /** "ene. 2026 – actualidad · 11 meses" */
    period(item: ExperienceItem): string {
        const from = `${MONTHS[item.start.month - 1]} ${item.start.year}`;
        const to = item.end ? `${MONTHS[item.end.month - 1]} ${item.end.year}` : 'actualidad';
        return `${from} – ${to} · ${this.duration(item.start, item.end)}`;
    }

    /** Meses contando el inicial y el final, como LinkedIn: ene.–dic. = 1 año. */
    private duration(start: MonthYear, end?: MonthYear): string {
        const now = new Date();
        const until = end ?? { year: now.getFullYear(), month: now.getMonth() + 1 };
        const total = (until.year - start.year) * 12 + (until.month - start.month) + 1;
        const years = Math.floor(total / 12);
        const months = total % 12;
        const parts: string[] = [];
        if (years) parts.push(`${years} ${years === 1 ? 'año' : 'años'}`);
        if (months) parts.push(`${months} ${months === 1 ? 'mes' : 'meses'}`);
        return parts.join(' ') || '1 mes';
    }
}
