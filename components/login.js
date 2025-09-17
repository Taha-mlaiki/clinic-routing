import { initRouter, trackListener } from '../router/router.js';

export function renderLogin() {
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <div class="card">
            <h1>Login</h1>
            <input type="password" id="password" placeholder="Enter Password">
            <button id="loginBtn">Login</button>
            <p class="error" id="error" style="display: none;">Invalid password</p>
        </div>
    `;
    root.appendChild(container);

    const loginBtn = container.querySelector('#loginBtn');
    const handler = async () => {
        const password = container.querySelector('#password').value;
        const storedHash = localStorage.getItem('passwordHash');
        const error = container.querySelector('#error');
        let attempts = parseInt(localStorage.getItem('loginAttempts') || '0');
        if (attempts >= 3) {
            error.textContent = 'Account locked. Try again later.';
            error.style.display = 'block';
            return;
        }
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
            .then(hash => Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join(''));
        if (hash === storedHash) {
            localStorage.setItem('loginAttempts', '0');
            window.location.hash = '/';
            initRouter();
        } else {
            attempts++;
            localStorage.setItem('loginAttempts', attempts);
            error.style.display = 'block';
        }
    };
    loginBtn.addEventListener('click', handler);
    trackListener(loginBtn, 'click', handler);
}