import { renderLogin } from '../components/login.js';
import { initRouter } from '../router/router.js';

async function hashPassword(password) {
    console.log("Hashing password");
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function initSecurity() {
    console.log("initSecurity called");
    const storedHash = localStorage.getItem('passwordHash');
    console.log("Stored hash:", storedHash);
    if (!storedHash) {
        console.log("No password hash found, rendering setup");
        renderPasswordSetup();
        
    } else {
        console.log("Password hash exists, rendering login");
        renderLogin();

    }
}

function renderPasswordSetup() {
    console.log("Rendering password setup");
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <div class="card">
            <h1>Set Password</h1>
            <input type="password" id="newPassword" placeholder="Enter New Password">
            <input type="password" id="confirmPassword" placeholder="Confirm Password">
            <button id="setPasswordBtn">Set Password</button>
            <p class="error" id="error" style="display: none;">Passwords do not match</p>
        </div>
    `;
    root.appendChild(container);

    const setPasswordBtn = container.querySelector('#setPasswordBtn');
    const handler = async () => {
        console.log("Set password button clicked");
        const newPassword = container.querySelector('#newPassword').value;
        const confirmPassword = container.querySelector('#confirmPassword').value;
        const error = container.querySelector('#error');
        if (newPassword !== confirmPassword) {
            console.log("Passwords do not match");
            error.style.display = 'block';
            return;
        }
        if (newPassword) {
            try {
                const hash = await hashPassword(newPassword);
                console.log("Generated hash:", hash);
                localStorage.setItem('passwordHash', hash);
                localStorage.setItem('loginAttempts', '0');
                console.log("Password hash saved, redirecting to /");
                window.location.hash = '/';
                    initRouter();
            } catch (e) {
                console.error("Error hashing password:", e);
                error.textContent = "Error setting password";
                error.style.display = 'block';
            }
        } else {
            console.log("Empty password entered");
            error.textContent = "Password cannot be empty";
            error.style.display = 'block';
        }
    };
    setPasswordBtn.addEventListener('click', handler);
}