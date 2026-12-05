/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (page header, one card per veterinarian with specialty
 * badges, data-testid). Data source unchanged.
 */
import { ref } from 'vue';

import { request, requireArray } from '../api/client.js';
import { capitalize, fullName, initials, plural } from '../utils/format.js';
import { useRequest } from '../utils/useRequest.js';

export const VetsPage = {
    setup() {
        const vets = ref([]);
        const state = useRequest(async ({ signal }) => {
            vets.value = requireArray(await request('/api/vet/vets', { signal }), 'Veterinarians could not be loaded.');
        });

        return {
            vets,
            capitalize,
            fullName,
            initials,
            plural,
            loading: state.loading,
            failed: state.failed,
            failure: state.failure
        };
    },
    template: `
        <section>
            <page-header title="Veterinarians" :subtitle="loading || failed ? '' : plural(vets.length, 'veterinarian') + ' at the clinic'"
                         :crumbs="[{ label: 'Home', to: '/' }, { label: 'Veterinarians' }]"></page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Veterinarian data"></load-failure>
            <div v-else-if="vets.length" class="row g-3" data-testid="vet-list">
                <div v-for="vet in vets" :key="vet.id" class="col-md-6 col-lg-4">
                    <article class="card h-100" data-testid="vet-card" :data-vet-id="vet.id">
                        <div class="card-body d-flex gap-3">
                            <span class="entity-avatar" aria-hidden="true">{{ initials(vet) }}</span>
                            <div>
                                <h2 class="h6 mb-2" data-testid="vet-name">{{ fullName(vet) }}</h2>
                                <div v-if="vet.specialties.length" class="d-flex flex-wrap gap-1">
                                    <span v-for="specialty in vet.specialties" :key="specialty.id" class="badge badge-specialty" data-testid="vet-specialty">{{ capitalize(specialty.name) }}</span>
                                </div>
                                <span v-else class="text-secondary small" data-testid="vet-no-specialty">No specialties</span>
                            </div>
                        </div>
                    </article>
                </div>
            </div>
            <div v-else class="card">
                <empty-state icon="fa-user-md" testid="vets-empty">No veterinarians found.</empty-state>
            </div>
        </section>
    `
};
