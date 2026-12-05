/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (app shell layout; API errors are now shown inside
 * the form that caused them, see components/ErrorAlert.js).
 */
export const RootApp = {
    template: `
        <div class="app-shell">
            <a class="visually-hidden-focusable" href="#main-content">Skip to main content</a>
            <navigation-bar></navigation-bar>
            <main id="main-content" class="app-main">
                <div class="container">
                    <router-view></router-view>
                </div>
            </main>
            <app-footer></app-footer>
            <chat-box></chat-box>
        </div>`
};
