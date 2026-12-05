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
 * page title with breadcrumbs, optional subtitle and an "actions" slot for the page's main buttons.
 */
export const PageHeader = {
    props: {
        title: {
            type: String,
            required: true
        },
        subtitle: {
            type: String,
            default: ''
        },
        // [{ label, to }]; the last crumb (current page) has no "to".
        crumbs: {
            type: Array,
            default: () => []
        }
    },
    template: `
        <div class="page-header">
            <div>
                <nav v-if="crumbs.length" aria-label="Breadcrumb" data-testid="breadcrumbs">
                    <ol class="breadcrumb">
                        <li v-for="crumb in crumbs" :key="crumb.label" class="breadcrumb-item" :class="{ active: !crumb.to }" :aria-current="crumb.to ? null : 'page'">
                            <router-link v-if="crumb.to" :to="crumb.to">{{ crumb.label }}</router-link>
                            <template v-else>{{ crumb.label }}</template>
                        </li>
                    </ol>
                </nav>
                <h1 data-testid="page-title">{{ title }}</h1>
                <p v-if="subtitle" class="page-subtitle" data-testid="page-subtitle">{{ subtitle }}</p>
            </div>
            <div v-if="$slots.actions" class="page-actions">
                <slot name="actions"></slot>
            </div>
        </div>`
};
