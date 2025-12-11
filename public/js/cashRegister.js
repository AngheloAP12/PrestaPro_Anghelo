// Cash register management module

let cashRegisterData = null;

/**
 * Load cash register status
 */
async function loadCashRegister() {
    try {
        const response = await API.reports.getCashRegister();
        cashRegisterData = response.data;
        renderCashRegister(cashRegisterData);
    } catch (error) {
        showNotification('Error al cargar caja: ' + error.message, 'error');
    }
}

/**
 * Render cash register
 */
function renderCashRegister(data) {
    // Update status badge
    const statusBadge = document.getElementById('cashStatus');
    if (data.status === 'open') {
        statusBadge.textContent = 'Abierta';
        statusBadge.className = 'badge badge-success';
        document.getElementById('btnOpenCash').disabled = true;
        document.getElementById('btnCloseCash').disabled = false;
        document.getElementById('btnAddTransaction').disabled = false;
    } else {
        statusBadge.textContent = 'Cerrada';
        statusBadge.className = 'badge badge-danger';
        document.getElementById('btnOpenCash').disabled = false;
        document.getElementById('btnCloseCash').disabled = true;
        document.getElementById('btnAddTransaction').disabled = true;
    }

    // Update balances
    document.getElementById('openingBalance').textContent = formatCurrency(data.openingBalance);
    document.getElementById('totalIncome').textContent = formatCurrency(data.totalIncome || 0);
    document.getElementById('totalExpenses').textContent = formatCurrency(data.totalExpenses || 0);
    document.getElementById('currentBalance').textContent = formatCurrency(data.currentBalance);

    // Render transactions
    renderTransactions(data.transactions || []);
}

/**
 * Render transactions table
 */
function renderTransactions(transactions) {
    const tbody = document.getElementById('transactionsTableBody');

    if (!transactions || transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No hay transacciones</td></tr>';
        return;
    }

    tbody.innerHTML = transactions.map(transaction => {
        const time = new Date(transaction.timestamp).toLocaleTimeString('es-PE');
        const typeText = transaction.type === 'income' ? 'Ingreso' : 'Egreso';
        const typeClass = transaction.type === 'income' ? 'badge-success' : 'badge-danger';
        const amountClass = transaction.type === 'income' ? 'amount-positive' : 'amount-negative';

        return `
            <tr>
                <td>${time}</td>
                <td><span class="badge ${typeClass}">${typeText}</span></td>
                <td>${transaction.description}</td>
                <td class="amount ${amountClass}">${formatCurrency(transaction.amount)}</td>
            </tr>
        `;
    }).join('');
}

/**
 * Open cash register
 */
async function openCashRegister(event) {
    event.preventDefault();

    const openingBalance = parseFloat(document.getElementById('openingBalanceInput').value);
    const cashier = document.getElementById('cashier').value;

    if (openingBalance < 0) {
        showNotification('El saldo inicial no puede ser negativo', 'error');
        return;
    }

    if (!cashier) {
        showNotification('Ingrese el nombre del cajero', 'error');
        return;
    }

    try {
        await API.reports.openCashRegister({
            openingBalance: openingBalance,
            cashier: cashier
        });

        showNotification('Caja abierta correctamente', 'success');
        closeModal('cashOpenModal');
        document.getElementById('cashOpenForm').reset();
        loadCashRegister();
    } catch (error) {
        showNotification('Error al abrir caja: ' + error.message, 'error');
    }
}

/**
 * Close cash register
 */
async function closeCashRegister() {
    if (!confirm('¿Está seguro de cerrar la caja? Esta acción no se puede deshacer.')) {
        return;
    }

    try {
        const response = await API.reports.closeCashRegister();
        const summary = response.data;

        // Show summary
        let summaryMessage = `
Caja cerrada correctamente

Saldo Inicial: ${formatCurrency(summary.openingBalance)}
Total Ingresos: ${formatCurrency(summary.totalIncome)}
Total Egresos: ${formatCurrency(summary.totalExpenses)}
Saldo Final: ${formatCurrency(summary.currentBalance)}
Saldo Esperado: ${formatCurrency(summary.expectedBalance)}

Diferencia: ${formatCurrency(summary.currentBalance - summary.expectedBalance)}
        `;

        alert(summaryMessage);
        showNotification('Caja cerrada correctamente', 'success');
        loadCashRegister();
    } catch (error) {
        showNotification('Error al cerrar caja: ' + error.message, 'error');
    }
}

/**
 * Add manual transaction
 */
async function addTransaction(event) {
    event.preventDefault();

    const transactionData = {
        type: document.getElementById('transactionType').value,
        amount: parseFloat(document.getElementById('transactionAmount').value),
        description: document.getElementById('transactionDescription').value,
        paymentMethod: 'efectivo'
    };

    if (transactionData.amount <= 0) {
        showNotification('El monto debe ser mayor a 0', 'error');
        return;
    }

    try {
        await API.reports.addTransaction(transactionData);
        showNotification('Transacción registrada correctamente', 'success');
        closeModal('transactionModal');
        document.getElementById('transactionForm').reset();
        loadCashRegister();
    } catch (error) {
        showNotification('Error al registrar transacción: ' + error.message, 'error');
    }
}

// Event listeners
document.getElementById('btnOpenCash')?.addEventListener('click', () => {
    document.getElementById('cashOpenForm').reset();
    openModal('cashOpenModal');
});

document.getElementById('btnCloseCash')?.addEventListener('click', closeCashRegister);

document.getElementById('btnAddTransaction')?.addEventListener('click', () => {
    document.getElementById('transactionForm').reset();
    openModal('transactionModal');
});

document.getElementById('cashOpenForm')?.addEventListener('submit', openCashRegister);
document.getElementById('transactionForm')?.addEventListener('submit', addTransaction);
