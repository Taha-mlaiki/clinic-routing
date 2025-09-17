import { addAppointment, getData, addPatient, updateAppointment, getAppointmentsByFilters } from '../storage/storage.js';
import { trackListener } from '../router/router.js';

export function renderAppointments() {
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <h1>Appointments</h1>
        <nav>
            <a href="#/">Dashboard</a>
            <a href="#/patients">Patients</a>
            <a href="#/appointments">Appointments</a>
            <a href="#/finances">Finances</a>
        </nav>
        <div class="card">
            <div style="display: flex; gap: 12px; margin-bottom: 16px;">
                <select id="filterPractitioner">
                    <option value="">All Practitioners</option>
                    <option value="Dr. Smith">Dr. Smith</option>
                    <option value="Dr. Jones">Dr. Jones</option>
                    <option value="Dr. Brown">Dr. Brown</option>
                </select>
                <select id="filterStatus">
                    <option value="">All Statuses</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="No-Show">No-Show</option>
                </select>
                <input type="date" id="filterDate" placeholder="Filter by Date">
            </div>
            <button id="addBtn">Add Appointment</button>
            <table id="appointmentList">
                <thead>
                    <tr>
                        <th>Patient</th>
                        <th>Practitioner</th>
                        <th>Room</th>
                        <th>Type</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
        <div class="card" id="form" style="display: none;">
            <h1 id="formTitle">Add Appointment</h1>
            <input type="hidden" id="appointmentId">
            <select id="patientId">
                <option value="">Select Patient</option>
                ${getData('patients').map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
            </select>
            <button id="newPatientBtn" class="secondary">Add New Patient</button>
            <div id="newPatientForm" style="display: none;">
                <input type="text" id="newPatientName" placeholder="Patient Name">
                <input type="text" id="newPatientPhone" placeholder="Phone">
                <input type="email" id="newPatientEmail" placeholder="Email">
                <button id="savePatientBtn">Save Patient</button>
                <button id="cancelPatientBtn" class="secondary">Cancel</button>
            </div>
            <select id="practitioner">
                <option value="">Select Practitioner</option>
                <option value="Dr. Smith">Dr. Smith</option>
                <option value="Dr. Jones">Dr. Jones</option>
                <option value="Dr. Brown">Dr. Brown</option>
            </select>
            <select id="room">
                <option value="">Select Room</option>
                <option value="Room 1">Room 1</option>
                <option value="Room 2">Room 2</option>
                <option value="Room 3">Room 3</option>
            </select>
            <select id="type">
                <option value="">Select Type</option>
                <option value="Consultation">Consultation</option>
                <option value="Follow-Up">Follow-Up</option>
                <option value="Procedure">Procedure</option>
            </select>
            <input type="date" id="date">
            <input type="time" id="time">
            <input type="number" id="duration" placeholder="Duration (minutes)" min="15">
            <select id="status">
                <option value="Scheduled">Scheduled</option>
                <option value="Cancelled">Cancelled</option>
                <option value="No-Show">No-Show</option>
            </select>
            <button id="saveBtn">Save Appointment</button>
            <button class="secondary" id="cancelBtn">Cancel</button>
        </div>
        <div class="card" id="dayView" style="display: none;">
            <h1>Day View</h1>
            <input type="date" id="dayViewDate">
            <table id="dayViewList">
                <thead>
                    <tr>
                        <th>Patient</th>
                        <th>Time</th>
                        <th>Duration</th>
                        <th>Practitioner</th>
                        <th>Room</th>
                        <th>Type</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
            <button class="secondary" id="closeDayViewBtn">Close</button>
        </div>
    `;
    root.appendChild(container);

    const patients = getData('patients');
    const renderTable = (filteredAppointments = getData('appointments')) => {
        const tbody = container.querySelector('#appointmentList tbody');
        tbody.innerHTML = filteredAppointments.map(a => {
            const patient = patients.find(p => p.id === a.patientId);
            return `
                <tr>
                    <td>${patient ? patient.name : 'Unknown'}</td>
                    <td>${a.practitioner || 'N/A'}</td>
                    <td>${a.room || 'N/A'}</td>
                    <td>${a.type || 'N/A'}</td>
                    <td>${a.date}</td>
                    <td>${a.time}</td>
                    <td>${a.duration || 'N/A'} min</td>
                    <td>${a.status}</td>
                    <td>
                        <button class="edit" data-id="${a.id}">Edit</button>
                        <button class="delete" data-id="${a.id}">Cancel</button>
                        <button class="noshow" data-id="${a.id}">No-Show</button>
                    </td>
                </tr>
            `;
        }).join('');
    };
    renderTable();

    const updatePatientDropdown = () => {
        const patientSelect = container.querySelector('#patientId');
        const currentValue = patientSelect.value;
        patientSelect.innerHTML = `
            <option value="">Select Patient</option>
            ${getData('patients').map(p => `<option value="${p.id}" ${p.id == currentValue ? 'selected' : ''}>${p.name}</option>`).join('')}
        `;
    };

    const addBtn = container.querySelector('#addBtn');
    const addHandler = () => {
        container.querySelector('#formTitle').textContent = 'Add Appointment';
        container.querySelector('#appointmentId').value = '';
        container.querySelector('#patientId').value = '';
        container.querySelector('#practitioner').value = '';
        container.querySelector('#room').value = '';
        container.querySelector('#type').value = '';
        container.querySelector('#date').value = '';
        container.querySelector('#time').value = '';
        container.querySelector('#duration').value = '';
        container.querySelector('#status').value = 'Scheduled';
        container.querySelector('#form').style.display = 'block';
        container.querySelector('#newPatientForm').style.display = 'none';
        container.querySelector('#dayView').style.display = 'none';
    };
    addBtn.addEventListener('click', addHandler);
    trackListener(addBtn, 'click', addHandler);

    const newPatientBtn = container.querySelector('#newPatientBtn');
    const newPatientHandler = () => {
        container.querySelector('#newPatientForm').style.display = 'block';
    };
    newPatientBtn.addEventListener('click', newPatientHandler);
    trackListener(newPatientBtn, 'click', newPatientHandler);

    const savePatientBtn = container.querySelector('#savePatientBtn');
    const savePatientHandler = () => {
        const newPatient = {
            name: container.querySelector('#newPatientName').value,
            phone: container.querySelector('#newPatientPhone').value,
            email: container.querySelector('#newPatientEmail').value,
        };
        if (newPatient.name) {
            addPatient(newPatient);
            updatePatientDropdown();
            container.querySelector('#newPatientForm').style.display = 'none';
            container.querySelector('#newPatientName').value = '';
            container.querySelector('#newPatientPhone').value = '';
            container.querySelector('#newPatientEmail').value = '';
        }
    };
    savePatientBtn.addEventListener('click', savePatientHandler);
    trackListener(savePatientBtn, 'click', savePatientHandler);

    const cancelPatientBtn = container.querySelector('#cancelPatientBtn');
    const cancelPatientHandler = () => {
        container.querySelector('#newPatientForm').style.display = 'none';
    };
    cancelPatientBtn.addEventListener('click', cancelPatientHandler);
    trackListener(cancelPatientBtn, 'click', cancelPatientHandler);

    const saveBtn = container.querySelector('#saveBtn');
    const saveHandler = () => {
        const appointmentId = container.querySelector('#appointmentId').value;
        const appointment = {
            patientId: parseInt(container.querySelector('#patientId').value),
            practitioner: container.querySelector('#practitioner').value,
            room: container.querySelector('#room').value,
            type: container.querySelector('#type').value,
            date: container.querySelector('#date').value,
            time: container.querySelector('#time').value,
            duration: parseInt(container.querySelector('#duration').value),
            status: container.querySelector('#status').value,
        };
        if (appointment.patientId && appointment.date && appointment.time) {
            if (appointmentId) {
                updateAppointment(parseInt(appointmentId), appointment);
            } else {
                addAppointment(appointment);
            }
            renderTable();
            container.querySelector('#form').style.display = 'none';
        }
    };
    saveBtn.addEventListener('click', saveHandler);
    trackListener(saveBtn, 'click', saveHandler);

    const cancelBtn = container.querySelector('#cancelBtn');
    const cancelHandler = () => {
        container.querySelector('#form').style.display = 'none';
        container.querySelector('#newPatientForm').style.display = 'none';
    };
    cancelBtn.addEventListener('click', cancelHandler);
    trackListener(cancelBtn, 'click', cancelHandler);

    const filterPractitioner = container.querySelector('#filterPractitioner');
    const filterStatus = container.querySelector('#filterStatus');
    const filterDate = container.querySelector('#filterDate');
    const filterHandler = () => {
        const filters = {
            practitioner: filterPractitioner.value,
            status: filterStatus.value,
            date: filterDate.value,
        };
        renderTable(getAppointmentsByFilters(filters));
    };
    filterPractitioner.addEventListener('change', filterHandler);
    filterStatus.addEventListener('change', filterHandler);
    filterDate.addEventListener('change', filterHandler);
    trackListener(filterPractitioner, 'change', filterHandler);
    trackListener(filterStatus, 'change', filterHandler);
    trackListener(filterDate, 'change', filterHandler);

    const dayViewDate = container.querySelector('#dayViewDate');
    const closeDayViewBtn = container.querySelector('#closeDayViewBtn');
    const dayViewHandler = () => {
        const date = dayViewDate.value;
        if (date) {
            const dayAppointments = getAppointmentsByFilters({ date });
            const dayViewTbody = container.querySelector('#dayViewList tbody');
            dayViewTbody.innerHTML = dayAppointments.map(a => {
                const patient = patients.find(p => p.id === a.patientId);
                return `
                    <tr>
                        <td>${patient ? patient.name : 'Unknown'}</td>
                        <td>${a.time}</td>
                        <td>${a.duration || 'N/A'} min</td>
                        <td>${a.practitioner || 'N/A'}</td>
                        <td>${a.room || 'N/A'}</td>
                        <td>${a.type || 'N/A'}</td>
                        <td>${a.status}</td>
                    </tr>
                `;
            }).join('') || '<tr><td colspan="7">No appointments for this date</td></tr>';
            container.querySelector('#dayView').style.display = 'block';
        }
    };
    dayViewDate.addEventListener('change', dayViewHandler);
    trackListener(dayViewDate, 'change', dayViewHandler);

    closeDayViewBtn.addEventListener('click', () => {
        container.querySelector('#dayView').style.display = 'none';
    });
    trackListener(closeDayViewBtn, 'click', () => {
        container.querySelector('#dayView').style.display = 'none';
    });

    container.querySelector('#appointmentList tbody').addEventListener('click', (e) => {
        const appointmentId = parseInt(e.target.dataset.id);
        const appointments = getData('appointments');
        if (e.target.classList.contains('edit')) {
            const appointment = appointments.find(a => a.id === appointmentId);
            if (appointment) {
                container.querySelector('#formTitle').textContent = 'Edit Appointment';
                container.querySelector('#appointmentId').value = appointmentId;
                container.querySelector('#patientId').value = appointment.patientId;
                container.querySelector('#practitioner').value = appointment.practitioner || '';
                container.querySelector('#room').value = appointment.room || '';
                container.querySelector('#type').value = appointment.type || '';
                container.querySelector('#date').value = appointment.date;
                container.querySelector('#time').value = appointment.time;
                container.querySelector('#duration').value = appointment.duration || '';
                container.querySelector('#status').value = appointment.status;
                container.querySelector('#form').style.display = 'block';
                container.querySelector('#newPatientForm').style.display = 'none';
                container.querySelector('#dayView').style.display = 'none';
            }
        } else if (e.target.classList.contains('delete')) {
            if (confirm('Are you sure you want to cancel this appointment?')) {
                updateAppointment(appointmentId, { ...appointments.find(a => a.id === appointmentId), status: 'Cancelled' });
                renderTable();
            }
        } else if (e.target.classList.contains('noshow')) {
            if (confirm('Mark this appointment as No-Show?')) {
                updateAppointment(appointmentId, { ...appointments.find(a => a.id === appointmentId), status: 'No-Show' });
                renderTable();
            }
        }
    });
    trackListener(container.querySelector('#appointmentList tbody'), 'click', (e) => {
        if (e.target.classList.contains('edit') || e.target.classList.contains('delete') || e.target.classList.contains('noshow')) {
            // Handled above
        }
    });
}