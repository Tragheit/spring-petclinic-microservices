/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh. Page header and breadcrumbs, labels above fields,
 * specific button names, "Cancel", API errors inside the form, data-testid; after registering, the new
 * owner's page opens. Field rules (required, telephone pattern) and API calls unchanged.
 */
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { jsonRequest, request, requireObject } from '../api/client.js';
import { clearError, reportError } from '../state/errors.js';
import { fullName } from '../utils/format.js';
import { useRequest } from '../utils/useRequest.js';
import { useSubmission } from '../utils/useSubmission.js';

export const OwnerFormPage = {
    setup() {
        const route = useRoute();
        const router = useRouter();
        const owner = reactive({
            firstName: '',
            lastName: '',
            address: '',
            city: '',
            telephone: ''
        });
        const savedName = ref('');
        const ownerId = route.params.ownerId;
        const state = useRequest(async ({ signal }) => {
            if (ownerId) {
                const loadedOwner = requireObject(await request(`/api/customer/owners/${ownerId}`, { signal }), 'Owner not found.');
                Object.assign(owner, loadedOwner);
                savedName.value = fullName(loadedOwner);
            }
        });
        const submission = useSubmission();
        const crumbs = computed(() => ownerId
            ? [{ label: 'Home', to: '/' }, { label: 'Owners', to: '/owners' },
                { label: savedName.value || 'Owner', to: `/owners/details/${ownerId}` }, { label: 'Edit' }]
            : [{ label: 'Home', to: '/' }, { label: 'Owners', to: '/owners' }, { label: 'Register owner' }]);

        async function submit(event) {
            if (!event.target.reportValidity() || submission.submitting.value) {
                return;
            }

            const payload = {
                firstName: owner.firstName.trim(),
                lastName: owner.lastName.trim(),
                address: owner.address.trim(),
                city: owner.city.trim(),
                telephone: owner.telephone.trim()
            };

            const errorContext = clearError();
            try {
                await submission.run(async ({ signal }) => {
                    if (ownerId) {
                        await request(`/api/customer/owners/${ownerId}`, { ...jsonRequest('PUT', payload), signal });
                        await router.push(`/owners/details/${ownerId}`);
                    } else {
                        const created = await request('/api/customer/owners', { ...jsonRequest('POST', payload), signal });
                        await router.push(created?.id ? `/owners/details/${created.id}` : '/owners');
                    }
                });
            } catch (error) {
                if (!error.cancelled) {
                    reportError(error, errorContext);
                }
            }
        }

        return {
            isEdit: Boolean(ownerId),
            cancelTarget: ownerId ? `/owners/details/${ownerId}` : '/owners',
            crumbs,
            owner,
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
            <page-header :title="isEdit ? 'Edit owner' : 'Register owner'"
                         :subtitle="isEdit ? 'Update the contact details.' : 'Add a new client of the clinic.'" :crumbs="crumbs"></page-header>

            <loading-spinner v-if="loading"></loading-spinner>
            <load-failure v-else-if="failed" :error="failure" resource="Owner details"></load-failure>
            <div v-else class="card form-card">
                <div class="card-body p-4">
                    <form data-testid="owner-form" @input="clearError" @submit.prevent="submit">
                        <error-alert></error-alert>
                        <div class="row g-3">
                            <div class="col-sm-6">
                                <label class="form-label" for="owner-first-name">First name<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="owner-first-name" v-model.trim="owner.firstName" class="form-control" autocomplete="given-name" required data-testid="owner-first-name-input">
                            </div>
                            <div class="col-sm-6">
                                <label class="form-label" for="owner-last-name">Last name<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="owner-last-name" v-model.trim="owner.lastName" class="form-control" autocomplete="family-name" required data-testid="owner-last-name-input">
                            </div>
                            <div class="col-12">
                                <label class="form-label" for="owner-address">Address<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="owner-address" v-model.trim="owner.address" class="form-control" autocomplete="street-address" required data-testid="owner-address-input">
                            </div>
                            <div class="col-sm-6">
                                <label class="form-label" for="owner-city">City<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="owner-city" v-model.trim="owner.city" class="form-control" autocomplete="address-level2" required data-testid="owner-city-input">
                            </div>
                            <div class="col-sm-6">
                                <label class="form-label" for="owner-telephone">Telephone<span class="required-mark" aria-hidden="true">*</span></label>
                                <input id="owner-telephone" v-model.trim="owner.telephone" class="form-control" inputmode="numeric" maxlength="12" pattern="[0-9]{1,12}"
                                       placeholder="6085551023" aria-describedby="owner-telephone-help" autocomplete="tel" required data-testid="owner-telephone-input">
                                <div id="owner-telephone-help" class="form-text">Digits only, up to 12.</div>
                            </div>
                        </div>
                        <div class="form-actions">
                            <button class="btn btn-primary" type="submit" :disabled="submitting" data-testid="owner-submit">
                                {{ submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Add owner' }}
                            </button>
                            <router-link class="btn btn-outline-secondary" :to="cancelTarget" data-testid="owner-cancel">Cancel</router-link>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    `
};
