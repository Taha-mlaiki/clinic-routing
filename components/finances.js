import { addRevenue, addExpense, setBudgetGoal, getBudgetSummary, getData } from '../storage/storage.js';
import { trackListener } from '../router/router.js';

export function renderFinances() {
    const root = document.getElementById('root');
    root.innerHTML = '';
    const container = document.createElement('div');
    container.className = 'container';
    container.innerHTML = `
        <h1>Finances</h1>
        <nav>
          <a href="#/">Dashboard</a>
            <a href="#/patients">Patients</a>
            <a href="#/appointments">Appointments</a>
            <a href="#/finances">Finances</a>
        </nav>
        <div class="card">
            <h2>Add Revenue</h2>
            <input type="number" id="revenueAmount" placeholder="Amount" min="0" step="0.01">
            <select id="paymentMethod">
                <option value="">Select Payment Method</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Insurance">Insurance</option>
            </select>
            <input type="text" id="revenueLabel" placeholder="Label (e.g., Consultation Fee)">
            <input type="date" id="revenueDate">
            <button id="saveRevenueBtn">Save Revenue</button>
        </div>
        <div class="card">
            <h2>Add Expense</h2>
            <input type="number" id="expenseAmount" placeholder="Amount" min="0" step="0.01">
            <select id="expenseCategory">
                <option value="">Select Category</option>
                <option value="Supplies">Supplies</option>
                <option value="Staff">Staff</option>
                <option value="Utilities">Utilities</option>
                <option value="Other">Other</option>
            </select>
            <input type="text" id="expenseLabel" placeholder="Label (e.g., Medical Supplies)">
            <input type="date" id="expenseDate">
            <button id="saveExpenseBtn">Save Expense</button>
        </div>
        <div class="card">
            <h2>Monthly Budget</h2>
            <input type="month" id="budgetMonth" placeholder="Select Month">
            <input type="number" id="budgetGoal" placeholder="Budget Goal" min="0" step="0.01">
            <button id="saveBudgetBtn">Set Budget Goal</button>
            <table id="budgetSummary">
                <thead>
                    <tr>
                        <th>Month</th>
                        <th>Revenue</th>
                        <th>Expenses</th>
                        <th>Net</th>
                        <th>Goal</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
        <div class="card">
            <h2>Financial Records</h2>
            <table id="financeList">
                <thead>
                    <tr>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Details</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody></tbody>
            </table>
        </div>
    `;
    root.appendChild(container);

    const renderFinanceTable = () => {
        const finances = getData('finances');
        const tbody = container.querySelector('#financeList tbody');
        if (finances && finances.revenues && finances.expenses) {
            const records = [
                ...finances.revenues.map(r => ({ type: 'Revenue', amount: r.amount, details: `${r.paymentMethod} - ${r.label}`, date: r.date })),
                ...finances.expenses.map(e => ({ type: 'Expense', amount: -e.amount, details: `${e.category} - ${e.label}`, date: e.date })),
            ].sort((a, b) => new Date(b.date) - new Date(a.date));
            tbody.innerHTML = records.map(r => `
                <tr>
                    <td>${r.type}</td>
                    <td>${r.amount.toFixed(2)}</td>
                    <td>${r.details}</td>
                    <td>${r.date}</td>
                </tr>
            `).join('');
        } else {
            tbody.innerHTML = '<tr><td colspan="4">No financial records</td></tr>';
        }
    };

    const renderBudgetSummary = (month) => {
        const tbody = container.querySelector('#budgetSummary tbody');
        if (month) {
            const summary = getBudgetSummary(month);
            const status = summary.net >= summary.goal ? 'On Track' : 'Over Budget';
            tbody.innerHTML = `
                <tr>
                    <td>${month}</td>
                    <td>${summary.totalRevenue.toFixed(2)}</td>
                    <td>${summary.totalExpenses.toFixed(2)}</td>
                    <td>${summary.net.toFixed(2)}</td>
                    <td>${summary.goal.toFixed(2)}</td>
                    <td class="${status === 'On Track' ? 'success' : 'error'}">${status}</td>
                </tr>
            `;
        } else {
            tbody.innerHTML = '<tr><td colspan="6">Select a month to view budget</td></tr>';
        }
    };

    renderFinanceTable();
    renderBudgetSummary();

    const saveRevenueBtn = container.querySelector('#saveRevenueBtn');
    const saveRevenueHandler = () => {
        const revenue = {
            amount: parseFloat(container.querySelector('#revenueAmount').value),
            paymentMethod: container.querySelector('#paymentMethod').value,
            label: container.querySelector('#revenueLabel').value,
            date: container.querySelector('#revenueDate').value || new Date().toISOString().split('T')[0],
        };
        if (revenue.amount && revenue.paymentMethod && revenue.label) {
            addRevenue(revenue);
            renderFinanceTable();
            container.querySelector('#revenueAmount').value = '';
            container.querySelector('#paymentMethod').value = '';
            container.querySelector('#revenueLabel').value = '';
            container.querySelector('#revenueDate').value = '';
        }
    };
    saveRevenueBtn.addEventListener('click', saveRevenueHandler);
    trackListener(saveRevenueBtn, 'click', saveRevenueHandler);

    const saveExpenseBtn = container.querySelector('#saveExpenseBtn');
    const saveExpenseHandler = () => {
        const expense = {
            amount: parseFloat(container.querySelector('#expenseAmount').value),
            category: container.querySelector('#expenseCategory').value,
            label: container.querySelector('#expenseLabel').value,
            date: container.querySelector('#expenseDate').value || new Date().toISOString().split('T')[0],
        };
        if (expense.amount && expense.category && expense.label) {
            addExpense(expense);
            renderFinanceTable();
            container.querySelector('#expenseAmount').value = '';
            container.querySelector('#expenseCategory').value = '';
            container.querySelector('#expenseLabel').value = '';
            container.querySelector('#expenseDate').value = '';
        }
    };
    saveExpenseBtn.addEventListener('click', saveExpenseHandler);
    trackListener(saveExpenseBtn, 'click', saveExpenseHandler);

    const saveBudgetBtn = container.querySelector('#saveBudgetBtn');
    const saveBudgetHandler = () => {
        const month = container.querySelector('#budgetMonth').value;
        const goal = parseFloat(container.querySelector('#budgetGoal').value);
        if (month && goal) {
            setBudgetGoal(month, goal);
            renderBudgetSummary(month);
            container.querySelector('#budgetGoal').value = '';
        }
    };
    saveBudgetBtn.addEventListener('click', saveBudgetHandler);
    trackListener(saveBudgetBtn, 'click', saveBudgetHandler);

    const budgetMonth = container.querySelector('#budgetMonth');
    const budgetMonthHandler = () => {
        renderBudgetSummary(budgetMonth.value);
    };
    budgetMonth.addEventListener('change', budgetMonthHandler);
    trackListener(budgetMonth, 'change', budgetMonthHandler);
}