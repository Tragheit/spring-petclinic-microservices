/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Contact card plus one card per pet with its own
 * actions ("Edit pet", "Add visit") and full visit history (newest first); empty states; data-testid.
 * Data source unchanged (gateway: owner with pets and visits).
 */
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';

import { request, requireObject } from '../api/client.js';
import { ageInYears, byDateDescending, formatDate } from '../utils/dates.js';
import { capitalize, formatPhone, fullName, initials, plural } from '../utils/format.js';
import { useRequest } from '../utils/useRequest.js';

export const OwnerDetailsPage = {
    setup() {
        const route = useRoute();
        const owner = ref(null);
        const state = useRequest(async ({ signal }) => {
            owner.value = requireObject(await request(`/api/gateway/owners/${route.params.ownerId}`, { signal }), 'Owner not found.');
        });
        const name = computed(() => fullName(owner.value) || 'Owner');
        const pets = computed(() => (owner.value?.pets || []).map((pet) => ({
            ...pet,
            visits: [...(pet.visits || [])].sort(byDateDescending)
        })));

        function petSummary(pet) {
            const age = ageInYears(pet.birthDate);
            const born = `born ${formatDate(pet.birthDate)}`;
            return [capitalize(pet.type?.name), age === null ? born : `${born} (${plural(age, 'year')})`]
                .filter(Boolean).join(' · ');
        }

        return {
            owner,
            name,
            pets,
            petSummary,
            formatDate,
            formatPhone,
            initials,
            plural,
            loading: state.loading,
            failed: state.failed,
            failure: state.failure
        };
    },
    template: `
        <section>
            <page-header :title="owner ? name : 'Owner'" :subtitle="owner ? owner.city : ''"
                         :crumbs="[{ label: 'Home', to: '/' }, { label: 'Owners', to: '/owners' }, { label: owner ? name : 'Owner' }]">
                <template v-if="owner" #actions>
                    <router-link class="btn btn-outline-secondary" :to="'/owners/' + owner.id + '/edit'" data-testid="owner-edit-button">
                        <span class="fa fa-pencil me-2" aria-hidden="true"></span>Edit owner
                    </router-link>
                    <router-link class="btn btn-primary" :to="'/owners/' + owner.id + '/new-pet'" data-testid="pet-add-button">
                        <span class="fa fa-plus me-2" aria-hidden="true"></span>Add pet
                    </router-link>
                </template>
            </page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Owner details"></load-failure>
            <div v-else-if="owner" class="row g-4">
                <div class="col-lg-4">
                    <div class="card" data-testid="owner-details" :data-owner-id="owner.id">
                        <div class="card-body">
                            <div class="d-flex align-items-center gap-3 mb-3">
                                <span class="entity-avatar" aria-hidden="true">{{ initials(owner) }}</span>
                                <h2 class="h5 mb-0" data-testid="owner-name">{{ name }}</h2>
                            </div>
                            <dl class="detail-list">
                                <dt>Address</dt>
                                <dd data-testid="owner-address">{{ owner.address }}</dd>
                                <dt>City</dt>
                                <dd data-testid="owner-city">{{ owner.city }}</dd>
                                <dt>Telephone</dt>
                                <dd class="tabular" data-testid="owner-telephone">{{ formatPhone(owner.telephone) }}</dd>
                            </dl>
                        </div>
                    </div>
                </div>

                <div class="col-lg-8">
                    <div class="section-title mt-0">
                        <h2>Pets <span class="badge text-bg-light border" data-testid="pet-count">{{ pets.length }}</span></h2>
                    </div>

                    <div v-if="!pets.length" class="card">
                        <empty-state icon="fa-paw" testid="pets-empty">
                            <p class="mb-2">{{ name }} has no pets registered yet.</p>
                            <router-link class="btn btn-primary btn-sm" :to="'/owners/' + owner.id + '/new-pet'">Add the first pet</router-link>
                        </empty-state>
                    </div>

                    <article v-for="pet in pets" :key="pet.id" class="card pet-card mb-3" data-testid="pet-card" :data-pet-id="pet.id">
                        <div class="card-header">
                            <div>
                                <h3 class="h5 mb-1" data-testid="pet-name">{{ pet.name }}</h3>
                                <div class="pet-meta" data-testid="pet-summary">{{ petSummary(pet) }}</div>
                            </div>
                            <div class="d-flex flex-wrap gap-2">
                                <router-link class="btn btn-outline-secondary btn-sm" :to="'/owners/' + owner.id + '/pets/' + pet.id"
                                             :aria-label="'Edit pet ' + pet.name" data-testid="pet-edit-button">
                                    <span class="fa fa-pencil me-1" aria-hidden="true"></span>Edit pet
                                </router-link>
                                <router-link class="btn btn-primary btn-sm" :to="'/owners/' + owner.id + '/pets/' + pet.id + '/visits'"
                                             :aria-label="'Add visit for ' + pet.name" data-testid="visit-add-button">
                                    <span class="fa fa-plus me-1" aria-hidden="true"></span>Add visit
                                </router-link>
                            </div>
                        </div>
                        <ul v-if="pet.visits.length" class="visit-list" :aria-label="'Visits of ' + pet.name" data-testid="visit-list">
                            <li v-for="visit in pet.visits" :key="visit.id" data-testid="visit-item" :data-visit-id="visit.id">
                                <span class="visit-date" data-testid="visit-date">{{ formatDate(visit.date) }}</span>
                                <span class="visit-description" data-testid="visit-description">{{ visit.description }}</span>
                            </li>
                        </ul>
                        <empty-state v-else icon="fa-calendar-o" testid="visits-empty">No visits yet.</empty-state>
                    </article>
                </div>
            </div>
        </section>
    `
};
