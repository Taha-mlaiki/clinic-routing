import { initRouter } from './router/router.js';
import { initSecurity } from './security/security.js';
import { initStorage } from './storage/storage.js';

document.addEventListener('DOMContentLoaded', () => {
    initStorage();
    initRouter();
    initSecurity();
});