/*
 * Copyright 2026 Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices)
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * Added to the fork for a master's thesis on AI in software testing (WWSI), UI refresh:
 * shows the API error of a failed submit (state/errors.js) inside the form that caused it.
 * Previously the same message was shown once at the top of every page.
 */
import { clearError, errorState } from '../state/errors.js';

export const ErrorAlert = {
    setup() {
        return {
            errorState,
            clearError
        };
    },
    template: `
        <div v-if="errorState.message" class="alert alert-danger alert-dismissible" role="alert" data-testid="form-error">
            <button type="button" class="btn-close" aria-label="Close" @click="clearError"></button>
            <div data-testid="form-error-message">{{ errorState.message }}</div>
            <ul v-if="errorState.details.length" class="mb-0 mt-2">
                <li v-for="detail in errorState.details" :key="detail">{{ detail }}</li>
            </ul>
        </div>`
};
