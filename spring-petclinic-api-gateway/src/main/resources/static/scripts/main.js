/*
 * Part of Spring PetClinic Microservices, licensed under the Apache License, Version 2.0.
 * Modified 2026-12-05 by Robert Lewandowski (fork: github.com/Tragheit/spring-petclinic-microservices) for a master's
 * thesis on AI in software testing (WWSI): UI refresh (registers the new shared components).
 */
import { createApp } from 'vue';

import { RootApp } from './RootApp.js';
import { AppFooter } from './components/AppFooter.js';
import { AppNavigation } from './components/AppNavigation.js';
import { ChatBox } from './components/ChatBox.js';
import { EmptyState } from './components/EmptyState.js';
import { ErrorAlert } from './components/ErrorAlert.js';
import { LoadFailure, LoadingSpinner } from './components/LoadingState.js';
import { PageHeader } from './components/PageHeader.js';
import { router } from './router.js';

const application = createApp(RootApp);
application.component('loading-spinner', LoadingSpinner);
application.component('load-failure', LoadFailure);
application.component('navigation-bar', AppNavigation);
application.component('chat-box', ChatBox);
application.component('app-footer', AppFooter);
application.component('page-header', PageHeader);
application.component('empty-state', EmptyState);
application.component('error-alert', ErrorAlert);
application.use(router);
application.mount('#app');
