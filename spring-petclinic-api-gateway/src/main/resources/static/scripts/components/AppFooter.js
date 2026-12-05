/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (text footer instead of the outdated sponsor logo).
 */
export const AppFooter = {
    template: `
        <footer class="app-footer" data-testid="app-footer">
            <div class="container d-flex flex-wrap justify-content-between gap-2">
                <span>PetClinic, a Spring PetClinic Microservices sample application</span>
                <span>Apache License 2.0</span>
            </div>
        </footer>`
};
