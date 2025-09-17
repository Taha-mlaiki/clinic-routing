import { addPatient, getData, updatePatient, deletePatient, getAppointmentsByPatient } from '../storage/storage.js';
import { trackListener } from '../router/router.js';

export function renderPatients() {
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <h1>Patients</h1>
        <nav>
            <a href="#/">Dashboard</a>
            <a href="#/patients">Patients</a>
            <a href="#/appointments">Appointments</a>
            <a href="#/finances">Finances</a>
        </nav>
        <div class="card">
            <input type="text" id="search" placeholder="Search by name">
            <button id="addBtn">Add Patient</button>
            <table id="patientList">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
        <div class="card" id="form" style="display: none;">
            <h1 id="formTitle">Add Patient</h1>
            <input type="text" id="name" placeholder="Name">
            <input type="text" id="phone" placeholder="Phone">
            <input type="email" id="email" placeholder="Email">
            <input type="hidden" id="patientId">
            <button id="saveBtn">Save</button>
            <button class="secondary" id="cancelBtn">Cancel</button>
        </div>
        <div class="card" id="history" style="display: none;">
            <h1>Appointment History</h1>
            <table id="historyList">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Time</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
            <button class="secondary" id="closeHistoryBtn">Close</button>
        </div>
    `;
    root.appendChild(container);

    const patients = getData('patients');
    const tbody = container.querySelector('#patientList tbody');
    const renderTable = (filteredPatients = patients) => {
        tbody.innerHTML = filteredPatients.map(p => `
            <tr>
                <td>${p.name}</td>
                <td>${p.phone}</td>
                <td>${p.email}</td>
                <td>
                    <button class="edit" data-id="${p.id}">Edit</button>
                    <button class="delete" data-id="${p.id}">Delete</button>
                    <button class="history" data-id="${p.id}">Historique</button>
                </td>
            </tr>
        `).join('');
    };
    renderTable();

    const addBtn = container.querySelector('#addBtn');
    const addHandler = () => {
        container.querySelector('#formTitle').textContent = 'Add Patient';
        container.querySelector('#patientId').value = '';
        container.querySelector('#name').value = '';
        container.querySelector('#phone').value = '';
        container.querySelector('#email').value = '';
        container.querySelector('#form').style.display = 'block';
        container.querySelector('#history').style.display = 'none';
    };
    addBtn.addEventListener('click', addHandler);
    trackListener(addBtn, 'click', addHandler);

    const saveBtn = container.querySelector('#saveBtn');
    const saveHandler = () => {
        const patientId = container.querySelector('#patientId').value;
        const patient = {
            name: container.querySelector('#name').value,
            phone: container.querySelector('#phone').value,
            email: container.querySelector('#email').value,
        };
        if (patientId) {
            updatePatient(parseInt(patientId), patient);
        } else {
            addPatient(patient);
        }
        renderPatients();
    };
    saveBtn.addEventListener('click', saveHandler);
    trackListener(saveBtn, 'click', saveHandler);

    const cancelBtn = container.querySelector('#cancelBtn');
    const cancelHandler = () => container.querySelector('#form').style.display = 'none';
    cancelBtn.addEventListener('click', cancelHandler);
    trackListener(cancelBtn, 'click', cancelHandler);

    const searchInput = container.querySelector('#search');
    const searchHandler = () => {
        const term = searchInput.value.toLowerCase();
        renderTable(patients.filter(p => p.name.toLowerCase().includes(term)));
    };
    searchInput.addEventListener('input', searchHandler);
    trackListener(searchInput, 'input', searchHandler);

    const closeHistoryBtn = container.querySelector('#closeHistoryBtn');
    const closeHistoryHandler = () => container.querySelector('#history').style.display = 'none';
    closeHistoryBtn.addEventListener('click', closeHistoryHandler);
    trackListener(closeHistoryBtn, 'click', closeHistoryHandler);

    tbody.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit')) {
            const patientId = parseInt(e.target.dataset.id);
            const patient = patients.find(p => p.id === patientId);
            if (patient) {
                container.querySelector('#formTitle').textContent = 'Edit Patient';
                container.querySelector('#patientId').value = patientId;
                container.querySelector('#name').value = patient.name;
                container.querySelector('#phone').value = patient.phone;
                container.querySelector('#email').value = patient.email;
                container.querySelector('#form').style.display = 'block';
                container.querySelector('#history').style.display = 'none';
            }
        } else if (e.target.classList.contains('delete')) {
            const patientId = parseInt(e.target.dataset.id);
            if (confirm('Are you sure you want to delete this patient?')) {
                deletePatient(patientId);
                renderPatients();
            }
        } else if (e.target.classList.contains('history')) {
            const patientId = parseInt(e.target.dataset.id);
            const appointments = getAppointmentsByPatient(patientId);
            const historyTbody = container.querySelector('#historyList tbody');
            historyTbody.innerHTML = appointments.length ? appointments.map(a => `
                <tr>
                    <td>${a.date}</td>
                    <td>${a.time}</td>
                </tr>
            `).join('') : '<tr><td colspan="2">No appointments found</td></tr>';
            container.querySelector('#history').style.display = 'block';
            container.querySelector('#form').style.display = 'none';
        }
    });
    trackListener(tbody, 'click', (e) => {
        if (e.target.classList.contains('edit') || e.target.classList.contains('delete') || e.target.classList.contains('history')) {
            // Handled above
        }
    });
}