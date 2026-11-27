import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { Home } from './features/home/home';

export const routes: Routes = [
    {
        path: '',
        component: MainLayout,
        children: [
            { path: '', component: Home, title: 'Edwin Niño — Portafolio de servicios' },
            {
                path: 'experience',
                loadComponent: () => import('./features/experience/experience').then((m) => m.Experience),
                title: 'Trayectoria — Edwin Niño',
            },
            {
                path: 'projects',
                loadComponent: () => import('./features/projects/projects').then((m) => m.Projects),
                title: 'Proyectos — Edwin Niño',
            },
            {
                path: 'skills',
                loadComponent: () => import('./features/skills/skills').then((m) => m.Skills),
                title: 'Competencias — Edwin Niño',
            },
            {
                path: 'contact',
                loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
                title: 'Contacto — Edwin Niño',
            },
        ]
    },
    { path: '**', redirectTo: '' }
];
