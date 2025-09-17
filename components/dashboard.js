import { getData } from '../storage/storage.js';
import { trackListener } from '../router/router.js';

export function renderDashboard() {
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <h1>Dashboard</h1>
        <nav>
            <a href="#/">Dashboard</a>
            <a href="#/patients">Patients</a>
            <a href="#/appointments">Appointments</a>
            <a href="#/finances">Finances</a>
        </nav>
        <div class="stats-grid">
            <div class="card stat-card">
                <h3>Total Patients</h3>
                <p id="totalPatients">0</p>
            </div>
            <div class="card stat-card">
                <h3>Total Appointments</h3>
                <p id="totalAppointments">0</p>
            </div>
            <div class="card stat-card">
                <h3>Total Revenue</h3>
                <p id="totalRevenue">$0.00</p>
            </div>
            <div class="card stat-card">
                <h3>Total Expenses</h3>
                <p id="totalExpenses">$0.00</p>
            </div>
        </div>
        <div class="card">
            <h2>Recent Appointments</h2>
            <table id="recentAppointments">
                <thead>
                    <tr>
                        <th>Patient</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;
    root.appendChild(container);

    const patients = getData('patients');
    const appointments = getData('appointments');
    const finances = getData('finances');

    // Update statistics
    container.querySelector('#totalPatients').textContent = patients.length;
    container.querySelector('#totalAppointments').textContent = appointments.length;
    const totalRevenue = (finances.revenues || []).reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const totalExpenses = (finances.expenses || []).reduce((sum, e) => sum + parseFloat(e.amount), 0);
    container.querySelector('#totalRevenue').textContent = `$${totalRevenue.toFixed(2)}`;
    container.querySelector('#totalExpenses').textContent = `$${totalExpenses.toFixed(2)}`;

    // Render recent appointments
    const tbody = container.querySelector('#recentAppointments tbody');
    const recentAppointments = appointments.slice(-5).reverse();
    tbody.innerHTML = recentAppointments.map(a => {
        const patient = patients.find(p => p.id === a.patientId);
        return `
            <tr>
                <td>${patient ? patient.name : 'Unknown'}</td>
                <td>${a.date}</td>
                <td>${a.time}</td>
                <td>${a.status}</td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="4">No recent appointments</td></tr>';

    // Navigation listeners
    const navLinks = container.querySelectorAll('nav a');
    navLinks.forEach(link => {
        const handler = () => window.location.hash = link.getAttribute('href');
        link.addEventListener('click', handler);
        trackListener(link, 'click', handler);
    });
}