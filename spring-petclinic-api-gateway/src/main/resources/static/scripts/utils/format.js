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
 * display helpers (display only; values sent to the API are not changed).
 */

// "6085551023" -> "608-555-1023" (10 digits); other lengths are shown as entered.
export function formatPhone(value) {
    const digits = String(value || '');
    return /^\d{10}$/.test(digits) ? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}` : digits;
}

export function fullName(person) {
    return person ? `${person.firstName || ''} ${person.lastName || ''}`.trim() : '';
}

export function initials(person) {
    return `${(person?.firstName || '').charAt(0)}${(person?.lastName || '').charAt(0)}`.toUpperCase();
}

export function capitalize(value) {
    const text = String(value || '');
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function plural(count, singular, pluralForm = `${singular}s`) {
    return `${count} ${count === 1 ? singular : pluralForm}`;
}
