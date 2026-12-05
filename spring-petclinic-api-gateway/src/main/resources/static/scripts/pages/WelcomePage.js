/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Home page with short description, quick actions and
 * counters read from the existing owners and vets endpoints (a counter shows "–" when its service is down).
 */
import { onMounted, onUnmounted, reactive } from 'vue';

import { request } from '../api/client.js';

export const WelcomePage = {
    setup() {
        const stats = reactive({
            owners: null,
            pets: null,
            vets: null
        });
        const controller = new AbortController();

        onMounted(async () => {
            const [owners, vets] = await Promise.allSettled([
                request('/api/customer/owners', { signal: controller.signal }),
                request('/api/vet/vets', { signal: controller.signal })
            ]);
            if (owners.status === 'fulfilled' && Array.isArray(owners.value)) {
                stats.owners = owners.value.length;
                stats.pets = owners.value.reduce((count, owner) => count + (owner.pets?.length || 0), 0);
            }
            if (vets.status === 'fulfilled' && Array.isArray(vets.value)) {
                stats.vets = vets.value.length;
            }
        });
        onUnmounted(() => controller.abort());

        function show(value) {
            return value === null ? '–' : value;
        }

        return {
            stats,
            show
        };
    },
    template: `
        <section>
            <div class="home-hero">
                <div>
                    <h1 data-testid="page-title">Welcome to PetClinic</h1>
                    <p>Manage pet owners, their pets and visit history, and see which veterinarians work at the clinic.</p>
                </div>
                <img src="/images/pets.png" alt="">
            </div>

            <h2 class="visually-hidden">Quick actions</h2>
            <div class="row g-3 mb-4">
                <div class="col-md-4">
                    <router-link class="action-tile" to="/owners" data-testid="home-find-owner">
                        <span class="entity-avatar" aria-hidden="true"><span class="fa fa-search"></span></span>
                        <span><span class="tile-title">Find an owner</span><span class="tile-text">Search by name, address, phone or pet</span></span>
                    </router-link>
                </div>
                <div class="col-md-4">
                    <router-link class="action-tile" to="/owners/new" data-testid="home-add-owner">
                        <span class="entity-avatar" aria-hidden="true"><span class="fa fa-user-plus"></span></span>
                        <span><span class="tile-title">Register an owner</span><span class="tile-text">Add a new client to the clinic</span></span>
                    </router-link>
                </div>
                <div class="col-md-4">
                    <router-link class="action-tile" to="/vets" data-testid="home-vets">
                        <span class="entity-avatar" aria-hidden="true"><span class="fa fa-user-md"></span></span>
                        <span><span class="tile-title">Veterinarians</span><span class="tile-text">The clinic's vets and their specialties</span></span>
                    </router-link>
                </div>
            </div>

            <h2 class="visually-hidden">Clinic in numbers</h2>
            <div class="row g-3">
                <div class="col-4">
                    <div class="card card-body" data-testid="stat-owners">
                        <div class="stat-value">{{ show(stats.owners) }}</div>
                        <div class="stat-label">Owners</div>
                    </div>
                </div>
                <div class="col-4">
                    <div class="card card-body" data-testid="stat-pets">
                        <div class="stat-value">{{ show(stats.pets) }}</div>
                        <div class="stat-label">Pets</div>
                    </div>
                </div>
                <div class="col-4">
                    <div class="card card-body" data-testid="stat-vets">
                        <div class="stat-value">{{ show(stats.vets) }}</div>
                        <div class="stat-label">Vets</div>
                    </div>
                </div>
            </div>
        </section>
    `
};
