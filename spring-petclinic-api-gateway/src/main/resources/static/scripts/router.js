/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (same routes as before; page titles, scroll to top,
 * a "page not found" view instead of redirecting unknown addresses to the home page).
 */
import { createRouter, createWebHistory } from 'vue-router';

import { NotFoundPage } from './pages/NotFoundPage.js';
import { OwnerDetailsPage } from './pages/OwnerDetailsPage.js';
import { OwnerFormPage } from './pages/OwnerFormPage.js';
import { OwnersPage } from './pages/OwnersPage.js';
import { PetFormPage } from './pages/PetFormPage.js';
import { VetsPage } from './pages/VetsPage.js';
import { VisitsPage } from './pages/VisitsPage.js';
import { WelcomePage } from './pages/WelcomePage.js';
import { clearError } from './state/errors.js';

export const router = createRouter({
    history: createWebHistory(),
    scrollBehavior() {
        return { top: 0 };
    },
    routes: [{
        path: '/',
        component: WelcomePage,
        meta: { title: 'Home' }
    }, {
        path: '/welcome',
        redirect: '/'
    }, {
        path: '/vets',
        component: VetsPage,
        meta: { title: 'Veterinarians' }
    }, {
        path: '/owners',
        component: OwnersPage,
        meta: { title: 'Owners' }
    }, {
        path: '/owners/new',
        component: OwnerFormPage,
        meta: { title: 'Register owner' }
    }, {
        path: '/owners/details/:ownerId',
        component: OwnerDetailsPage,
        meta: { title: 'Owner' }
    }, {
        path: '/owners/:ownerId/edit',
        component: OwnerFormPage,
        meta: { title: 'Edit owner' }
    }, {
        path: '/owners/:ownerId/new-pet',
        component: PetFormPage,
        meta: { title: 'Add pet' }
    }, {
        path: '/owners/:ownerId/pets/:petId',
        component: PetFormPage,
        meta: { title: 'Edit pet' }
    }, {
        path: '/owners/:ownerId/pets/:petId/visits',
        component: VisitsPage,
        meta: { title: 'Visits' }
    }, {
        path: '/:pathMatch(.*)*',
        component: NotFoundPage,
        meta: { title: 'Page not found' }
    }]
});

router.afterEach((to) => {
    clearError();
    document.title = to.meta.title ? `${to.meta.title} · PetClinic` : 'PetClinic';
});
