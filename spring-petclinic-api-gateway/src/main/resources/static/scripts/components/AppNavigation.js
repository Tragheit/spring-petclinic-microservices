/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (light navigation bar without a collapsed menu, so all
 * links are visible on phones too; "Owners" stays active on every owner, pet and visit page; data-testid).
 */
import { useRoute } from 'vue-router';

export const AppNavigation = {
    setup() {
        const route = useRoute();

        function isActive(prefix) {
            return prefix === '/' ? route.path === '/' : route.path.startsWith(prefix);
        }

        return {
            isActive
        };
    },
    template: `
        <header class="app-navbar">
            <div class="container">
                <router-link class="app-brand" to="/" data-testid="nav-brand" aria-label="PetClinic home">
                    <span class="app-brand-mark" aria-hidden="true"><span class="fa fa-paw"></span></span>
                    <span class="app-brand-text">PetClinic</span>
                </router-link>
                <nav aria-label="Main">
                    <ul class="app-nav">
                        <li>
                            <router-link to="/" :class="{ active: isActive('/') }" :aria-current="isActive('/') ? 'page' : null" data-testid="nav-home">
                                <span class="fa fa-home" aria-hidden="true"></span><span>Home</span>
                            </router-link>
                        </li>
                        <li>
                            <router-link to="/owners" :class="{ active: isActive('/owners') }" :aria-current="isActive('/owners') ? 'page' : null" data-testid="nav-owners">
                                <span class="fa fa-users" aria-hidden="true"></span><span>Owners</span>
                            </router-link>
                        </li>
                        <li>
                            <router-link to="/vets" :class="{ active: isActive('/vets') }" :aria-current="isActive('/vets') ? 'page' : null" data-testid="nav-vets">
                                <span class="fa fa-user-md" aria-hidden="true"></span><span>Veterinarians</span>
                            </router-link>
                        </li>
                    </ul>
                </nav>
            </div>
        </header>`
};
