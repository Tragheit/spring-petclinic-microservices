/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Page header and breadcrumbs, single-column form
 * (it used to be wider than the window), labels above fields, specific button names, "Cancel", API errors
 * inside the form, data-testid. Field rules and API calls unchanged.
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { jsonRequest, request, requireArray, requireObject } from '../api/client.js';
import { clearError, reportError } from '../state/errors.js';
import { toDateInputValue } from '../utils/dates.js';
import { capitalize, fullName } from '../utils/format.js';
import { useRequest } from '../utils/useRequest.js';
import { useSubmission } from '../utils/useSubmission.js';

export const PetFormPage = {
    setup() {
        const route = useRoute();
        const router = useRouter();
        const ownerId = route.params.ownerId;
        const petId = route.params.petId;
        const types = ref([]);
        const savedName = ref('');
        const pet = reactive({
            id: null,
            owner: '',
            name: '',
            birthDate: '',
            typeId: ''
        });
        const state = useRequest(async ({ signal }) => {
            types.value = requireArray(await request('/api/customer/petTypes', { signal }), 'Pet types could not be loaded.');

            if (petId) {
                const loadedPet = requireObject(await request(`/api/customer/owners/${ownerId}/pets/${petId}`, { signal }), 'Pet not found.');
                Object.assign(pet, {
                    id: loadedPet.id,
                    owner: loadedPet.owner,
                    name: loadedPet.name,
                    birthDate: toDateInputValue(loadedPet.birthDate),
                    typeId: String(loadedPet.type.id)
                });
                savedName.value = loadedPet.name;
            } else {
                const owner = requireObject(await request(`/api/customer/owners/${ownerId}`, { signal }), 'Owner not found.');
                pet.owner = fullName(owner);
                pet.typeId = types.value.length ? String(types.value[0].id) : '';
            }
        });
        const submission = useSubmission();
        const ownerPage = `/owners/details/${ownerId}`;
        const crumbs = computed(() => [
            { label: 'Home', to: '/' },
            { label: 'Owners', to: '/owners' },
            { label: pet.owner || 'Owner', to: ownerPage },
            { label: petId ? `Edit ${savedName.value || 'pet'}` : 'Add pet' }
        ]);

        async function submit(event) {
            if (!event.target.reportValidity() || submission.submitting.value) {
                return;
            }

            const payload = {
                id: pet.id || 0,
                name: pet.name.trim(),
                birthDate: pet.birthDate,
                typeId: Number(pet.typeId)
            };
            const petPath = petId ? `/${petId}` : '';
            const url = `/api/customer/owners/${ownerId}/pets${petPath}`;

            const errorContext = clearError();
            try {
                await submission.run(async ({ signal }) => {
                    await request(url, { ...jsonRequest(petId ? 'PUT' : 'POST', payload), signal });
                    await router.push(ownerPage);
                });
            } catch (error) {
                if (!error.cancelled) {
                    reportError(error, errorContext);
                }
            }
        }

        return {
            isEdit: Boolean(petId),
            savedName,
            ownerPage,
            crumbs,
            pet,
            types,
            capitalize,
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
            <page-header :title="isEdit ? 'Edit pet' : 'Add pet'" :crumbs="crumbs"></page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Pet details"></load-failure>
            <div v-else class="card form-card">
                <div class="card-body p-4">
                    <form data-testid="pet-form" @input="clearError" @change="clearError" @submit.prevent="submit">
                        <error-alert></error-alert>
                        <div class="row g-3">
                            <div class="col-12">
                                <span class="form-label d-block" id="pet-owner-label">Owner</span>
                                <p class="form-control-plaintext py-0 mb-0" aria-labelledby="pet-owner-label" data-testid="pet-owner">{{ pet.owner }}</p>
                            </div>
                            <div class="col-12">
                                <label class="form-label" for="pet-name">Name<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="pet-name" v-model.trim="pet.name" class="form-control" required type="text" data-testid="pet-name-input">
                            </div>
                            <div class="col-sm-6">
                                <label class="form-label" for="pet-birth-date">Birth date<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="pet-birth-date" v-model="pet.birthDate" class="form-control" required type="date" data-testid="pet-birth-date-input">
                            </div>
                            <div class="col-sm-6">
                                <label class="form-label" for="pet-type">Type<span class="required-mark" aria-hidden="true">*</span></label>
                                <select id="pet-type" v-model="pet.typeId" class="form-select" required data-testid="pet-type-select">
                                    <option v-for="type in types" :key="type.id" :value="String(type.id)">
                                        {{ capitalize(type.name) }}
                                    </option>
                                </select>
                            </div>
                        </div>
                        <div class="form-actions">
                            <button class="btn btn-primary" type="submit" :disabled="submitting" data-testid="pet-submit">
                                {{ submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add pet' }}
                            </button>
                            <router-link class="btn btn-outline-secondary" :to="ownerPage" data-testid="pet-cancel">Cancel</router-link>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    `
};
