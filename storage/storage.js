const STORAGE_KEY = 'clinicData';

export function initStorage() {
    if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            patients: [],
            appointments: [],
            finances: { revenues: [], expenses: [], budgetGoals: {} },
        }));
    }
}

export function getData(key) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (key === 'finances' && (!data[key] || !data[key].revenues || !data[key].expenses)) {
        return { revenues: [], expenses: [], budgetGoals: {} };
    }
    return data[key] || [];
}

export function saveData(key, items) {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    data[key] = items;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function addPatient(patient) {
    const patients = getData('patients');
    patients.push({ id: Date.now(), ...patient });
    saveData('patients', patients);
}

export function updatePatient(patientId, updatedPatient) {
    const patients = getData('patients');
    const index = patients.findIndex(p => p.id === patientId);
    if (index !== -1) {
        patients[index] = { id: patientId, ...updatedPatient };
        saveData('patients', patients);
    }
}

export function deletePatient(patientId) {
    const patients = getData('patients');
    const updatedPatients = patients.filter(p => p.id !== patientId);
    saveData('patients', updatedPatients);
}

export function addAppointment(appointment) {
    const appointments = getData('appointments');
    appointments.push({ id: Date.now(), status: 'Scheduled', ...appointment });
    saveData('appointments', appointments);
}

export function updateAppointment(appointmentId, updatedAppointment) {
    const appointments = getData('appointments');
    const index = appointments.findIndex(a => a.id === appointmentId);
    if (index !== -1) {
        appointments[index] = { id: appointmentId, ...updatedAppointment };
        saveData('appointments', appointments);
    }
}

export function addRevenue(revenue) {
    const finances = getData('finances');
    if (!finances.revenues) {
        finances.revenues = [];
    }
    finances.revenues.push({ id: Date.now(), ...revenue });
    saveData('finances', finances);
}

export function addExpense(expense) {
    const finances = getData('finances');
    if (!finances.expenses) {
        finances.expenses = [];
    }
    finances.expenses.push({ id: Date.now(), ...expense });
    saveData('finances', finances);
}

export function setBudgetGoal(month, goal) {
    const finances = getData('finances');
    finances.budgetGoals[month] = goal;
    saveData('finances', finances);
}

export function getBudgetSummary(month) {
    const finances = getData('finances');
    const revenues = finances.revenues.filter(r => r.date.startsWith(month));
    const expenses = finances.expenses.filter(e => e.date.startsWith(month));
    const totalRevenue = revenues.reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const goal = parseFloat(finances.budgetGoals[month] || 0);
    return { totalRevenue, totalExpenses, net: totalRevenue - totalExpenses, goal };
}

export function getAppointmentsByPatient(patientId) {
    const appointments = getData('appointments');
    return appointments.filter(a => a.patientId === patientId);
}

export function getAppointmentsByFilters({ practitioner, status, date }) {
    let appointments = getData('appointments');
    if (practitioner) {
        appointments = appointments.filter(a => a.practitioner === practitioner);
    }
    if (status) {
        appointments = appointments.filter(a => a.status === status);
    }
    if (date) {
        appointments = appointments.filter(a => a.date === date);
    }
    return appointments;
}