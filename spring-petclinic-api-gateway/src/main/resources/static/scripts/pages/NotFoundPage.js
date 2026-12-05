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
 * shown for unknown addresses (previously they silently redirected to the home page).
 */
export const NotFoundPage = {
    template: `
        <section class="card" data-testid="not-found">
            <div class="empty-state py-5">
                <span class="fa fa-question-circle" aria-hidden="true"></span>
                <h1 class="h3 text-body" data-testid="page-title">Page not found</h1>
                <p>The address you opened does not exist in PetClinic.</p>
                <div class="d-flex justify-content-center gap-2">
                    <router-link class="btn btn-primary" to="/" data-testid="not-found-home-link">Go to home page</router-link>
                    <router-link class="btn btn-outline-secondary" to="/owners">Find an owner</router-link>
                </div>
            </div>
        </section>`
};
