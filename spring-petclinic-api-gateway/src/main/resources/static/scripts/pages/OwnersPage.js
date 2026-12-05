/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Page header with "Add owner", search with result count
 * and empty state, readable phone numbers, compact rows on phones; data-testid. Search logic unchanged
 * (matches any owner field, including pet names).
 */
import { computed, ref } from 'vue';

import { request, requireArray } from '../api/client.js';
import { formatPhone, fullName } from '../utils/format.js';
import { matchesQuery } from '../utils/matchesQuery.js';
import { useRequest } from '../utils/useRequest.js';

export const OwnersPage = {
    setup() {
        const owners = ref([]);
        const query = ref('');
        const state = useRequest(async ({ signal }) => {
            owners.value = requireArray(await request('/api/customer/owners', { signal }), 'Owners could not be loaded.');
        });
        const filteredOwners = computed(() => {
            const normalizedQuery = query.value.trim().toLowerCase();
            if (!normalizedQuery) {
                return owners.value;
            }
            return owners.value.filter((owner) => matchesQuery(owner, normalizedQuery));
        });

        function petNames(owner) {
            return (owner.pets || []).map((pet) => pet.name).join(', ');
        }

        return {
            query,
            owners,
            filteredOwners,
            petNames,
            formatPhone,
            fullName,
            loading: state.loading,
            failed: state.failed,
            failure: state.failure
        };
    },
    template: `
        <section>
            <page-header title="Owners" :crumbs="[{ label: 'Home', to: '/' }, { label: 'Owners' }]">
                <template #actions>
                    <router-link class="btn btn-primary" to="/owners/new" data-testid="owner-add-button">
                        <span class="fa fa-user-plus me-2" aria-hidden="true"></span>Add owner
                    </router-link>
                </template>
            </page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Owner data"></load-failure>
            <div v-else class="card">
                <div class="card-header py-3">
                    <form class="row g-2 align-items-center" role="search" @submit.prevent>
                        <div class="col-md-6">
                            <label class="form-label visually-hidden" for="owner-query">Search owners</label>
                            <div class="input-group">
                                <span class="input-group-text" aria-hidden="true"><span class="fa fa-search"></span></span>
                                <input id="owner-query" v-model="query" class="form-control" name="query" type="search"
                                       placeholder="Search by name, address, city, telephone or pet" data-testid="owner-search-input">
                            </div>
                        </div>
                        <div class="col-md-6 text-md-end text-secondary" aria-live="polite" data-testid="owner-count">
                            <template v-if="query.trim()">{{ filteredOwners.length }} of {{ owners.length }} owners</template>
                            <template v-else>{{ owners.length }} owners</template>
                        </div>
                    </form>
                </div>

                <div v-if="filteredOwners.length" class="table-responsive">
                    <table class="table table-hover align-middle" data-testid="owner-table">
                        <thead>
                            <tr>
                                <th scope="col" class="ps-3">Name</th>
                                <th scope="col" class="d-none d-md-table-cell">Address</th>
                                <th scope="col" class="d-none d-md-table-cell">City</th>
                                <th scope="col" class="d-none d-sm-table-cell">Telephone</th>
                                <th scope="col" class="d-none d-lg-table-cell">Pets</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="owner in filteredOwners" :key="owner.id" data-testid="owner-row" :data-owner-id="owner.id">
                                <td class="ps-3">
                                    <router-link class="owner-name-link" :to="'/owners/details/' + owner.id" data-testid="owner-link">{{ fullName(owner) }}</router-link>
                                    <div class="d-md-none small text-secondary">{{ owner.city }}<template v-if="petNames(owner)"> · {{ petNames(owner) }}</template></div>
                                </td>
                                <td class="d-none d-md-table-cell">{{ owner.address }}</td>
                                <td class="d-none d-md-table-cell">{{ owner.city }}</td>
                                <td class="d-none d-sm-table-cell tabular">{{ formatPhone(owner.telephone) }}</td>
                                <td class="d-none d-lg-table-cell">{{ petNames(owner) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <empty-state v-else-if="query.trim()" icon="fa-search" testid="owners-empty">
                    <p class="mb-2">No owners match “{{ query.trim() }}”.</p>
                    <button class="btn btn-outline-secondary btn-sm" type="button" data-testid="owner-search-clear" @click="query = ''">Clear search</button>
                </empty-state>
                <empty-state v-else icon="fa-users" testid="owners-empty">
                    <p class="mb-2">No owners registered yet.</p>
                    <router-link class="btn btn-primary btn-sm" to="/owners/new">Add the first owner</router-link>
                </empty-state>
            </div>
        </section>
    `
};
