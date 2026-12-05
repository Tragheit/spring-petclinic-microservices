/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. The page now says which pet and owner the visit is for
 * (read from the existing owner endpoint, display only), form and visit history side by side, "Cancel",
 * API errors inside the form, data-testid. The visit request (date, description) is unchanged.
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { jsonRequest, request, requireArray } from '../api/client.js';
import { clearError, reportError } from '../state/errors.js';
import { byDateDescending, formatDate, today } from '../utils/dates.js';
import { capitalize, fullName } from '../utils/format.js';
import { useRequest } from '../utils/useRequest.js';
import { useSubmission } from '../utils/useSubmission.js';

export const VisitsPage = {
    setup() {
        const route = useRoute();
        const router = useRouter();
        const ownerId = route.params.ownerId;
        const petId = route.params.petId;
        const visits = ref([]);
        const owner = ref(null);
        const form = reactive({
            date: today(),
            description: ''
        });
        const url = `/api/visit/owners/${ownerId}/pets/${petId}/visits`;
        const ownerPage = `/owners/details/${ownerId}`;
        const state = useRequest(async ({ signal }) => {
            const [loadedVisits, loadedOwner] = await Promise.all([
                request(url, { signal }),
                // Context only: the page still works if the owner cannot be read.
                request(`/api/customer/owners/${ownerId}`, { signal }).catch(() => null)
            ]);
            visits.value = requireArray(loadedVisits, 'Visits could not be loaded.');
            owner.value = loadedOwner;
        });
        const submission = useSubmission();
        const pet = computed(() => (owner.value?.pets || []).find((candidate) => String(candidate.id) === String(petId)) || null);
        const ownerName = computed(() => fullName(owner.value));
        const sortedVisits = computed(() => [...visits.value].sort(byDateDescending));
        const crumbs = computed(() => [
            { label: 'Home', to: '/' },
            { label: 'Owners', to: '/owners' },
            { label: ownerName.value || 'Owner', to: ownerPage },
            { label: pet.value ? `Visits of ${pet.value.name}` : 'Visits' }
        ]);
        const subtitle = computed(() => {
            if (!pet.value) {
                return '';
            }
            return `${capitalize(pet.value.type?.name)}, born ${formatDate(pet.value.birthDate)} · owner: ${ownerName.value}`;
        });

        async function submit(event) {
            if (!event.target.reportValidity() || submission.submitting.value) {
                return;
            }

            const errorContext = clearError();
            try {
                await submission.run(async ({ signal }) => {
                    await request(url, {
                        ...jsonRequest('POST', {
                            date: form.date,
                            description: form.description.trim()
                        }),
                        signal
                    });
                    await router.push(ownerPage);
                });
            } catch (error) {
                if (!error.cancelled) {
                    reportError(error, errorContext);
                }
            }
        }

        return {
            form,
            pet,
            crumbs,
            subtitle,
            ownerPage,
            sortedVisits,
            formatDate,
            loading: state.loading,
            failed: state.failed,
            failure: state.failure,
            submitting: submission.submitting,
            clearError,
            submit
        };
    },
    template: `
        <section>
            <page-header :title="pet ? 'New visit for ' + pet.name : 'New visit'" :subtitle="subtitle" :crumbs="crumbs"></page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Visit data"></load-failure>
            <div v-else class="row g-4">
                <div class="col-lg-6">
                    <div class="card">
                        <div class="card-body p-4">
                            <h2 class="h5 mb-3">Visit details</h2>
                            <form data-testid="visit-form" @input="clearError" @submit.prevent="submit">
                                <error-alert></error-alert>
                                <div class="mb-3">
                                    <label class="form-label" for="visit-date">Date<span class="required-mark" aria-hidden="true">*</span></label>
                                    <input id="visit-date" v-model="form.date" type="date" class="form-control" required data-testid="visit-date-input">
                                </div>
                                <div>
                                    <label class="form-label" for="visit-description">Description<span class="required-mark" aria-hidden="true">*</span></label>
                                    <textarea id="visit-description" v-model.trim="form.description" class="form-control" rows="4" maxlength="8192"
                                              style="resize: vertical;" placeholder="Reason for the visit, findings, treatment" required data-testid="visit-description-input"></textarea>
                                </div>
                                <div class="form-actions">
                                    <button class="btn btn-primary" type="submit" :disabled="submitting" data-testid="visit-submit">
                                        {{ submitting ? 'Saving...' : 'Add visit' }}
                                    </button>
                                    <router-link class="btn btn-outline-secondary" :to="ownerPage" data-testid="visit-cancel">Cancel</router-link>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="card">
                        <div class="card-header py-3">
                            <h2 class="h5 mb-0">Visit history <span class="badge text-bg-light border" data-testid="visit-count">{{ sortedVisits.length }}</span></h2>
                        </div>
                        <ul v-if="sortedVisits.length" class="visit-list" data-testid="visit-history">
                            <li v-for="visit in sortedVisits" :key="visit.id" data-testid="visit-item" :data-visit-id="visit.id">
                                <span class="visit-date" data-testid="visit-date">{{ formatDate(visit.date) }}</span>
                                <span class="visit-description" data-testid="visit-description">{{ visit.description }}</span>
                            </li>
                        </ul>
                        <empty-state v-else icon="fa-calendar-o" testid="visits-empty">No previous visits.</empty-state>
                    </div>
                </div>
            </div>
        </section>
    `
};
