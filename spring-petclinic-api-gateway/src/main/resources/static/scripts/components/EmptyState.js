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
 * message shown instead of an empty list or table (pass the list's data-testid as "testid").
 */
export const EmptyState = {
    props: {
        icon: {
            type: String,
            default: 'fa-info-circle'
        },
        testid: {
            type: String,
            default: 'empty-state'
        }
    },
    template: `
        <div class="empty-state" :data-testid="testid">
            <span class="fa" :class="icon" aria-hidden="true"></span>
            <slot></slot>
        </div>`
};
