import { renderLogin } from '../components/login.js';
import { renderPatients } from '../components/patients.js';
import { renderAppointments } from '../components/appointments.js';
import { renderFinances } from '../components/finances.js';
import { renderDashboard } from '../components/dashboard.js';

const routes = {
    '/': renderDashboard,
    '/login': renderLogin,
    '/patients': renderPatients,
    '/appointments': renderAppointments,
    '/finances': renderFinances,
};

let activeListeners = [];

export function initRouter() {
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
}

function handleRoute() {
    cleanUpListeners();
    const path = window.location.hash.slice(1) || '/';
    const renderFunc = routes[path] || (() => {
        const root = document.getElementById('root');
        root.innerHTML = '<h1>404 Not Found</h1>';
    });
    renderFunc();
}

function cleanUpListeners() {
    activeListeners.forEach(({ element, type, handler }) => {
        element.removeEventListener(type, handler);
    });
    activeListeners = [];
}

export function trackListener(element, type, handler) {
    activeListeners.push({ element, type, handler });
}