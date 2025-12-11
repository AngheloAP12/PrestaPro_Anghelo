// Loans management module

let allLoans = [];
let allClientsMap = {};

/**
 * Load all loans
 */
async function loadLoans() {
    try {
        const [loansResponse, clientsResponse] = await Promise.all([
            API.loans.getAll(),
            API.clients.getAll()
        ]);

        allLoans = loansResponse.data;

        // Create clients map for quick lookup
        allClientsMap = {};
        clientsResponse.data.forEach(client => {
            allClientsMap[client.id] = client;
        });

        renderLoansTable(allLoans);
    } catch (error) {
        showNotification('Error al cargar préstamos: ' + error.message, 'error');
    }
}

/**
 * Render loans table
 */
function renderLoansTable(loans) {
    const tbody = document.getElementById('loansTableBody');

    if (!loans || loans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No hay préstamos registrados</td></tr>';
        return;
    }

    tbody.innerHTML = loans.map(loan => {
        const client = allClientsMap[loan.clientId];
        const clientName = client ? client.name : 'Desconocido';

        let statusClass = 'status-active';
        let statusText = 'Activo';

        if (loan.status === 'paid') {
            statusClass = 'status-paid';
            statusText = 'Pagado';
        } else if (loan.isOverdue) {
            statusClass = 'status-overdue';
            statusText = 'Vencido';
        }

        return `
            <tr>
                <td>${loan.id}</td>
                <td><strong>${clientName}</strong></td>
                <td class="amount">${formatCurrency(loan.amount)}</td>
                <td class="amount amount-positive">${formatCurrency(loan.totalPaid || 0)}</td>
                <td class="amount ${loan.remainingBalance > 0 ? 'amount-negative' : 'amount-positive'}">
                    ${formatCurrency(loan.remainingBalance || 0)}
                </td>
                <td class="amount amount-negative">
                    ${loan.lateFees > 0 ? formatCurrency(loan.lateFees) : '-'}
                    ${loan.monthsOverdue > 0 ? `<br><small>(${loan.monthsOverdue} mes${loan.monthsOverdue > 1 ? 'es' : ''})</small>` : ''}
                </td>
                <td>${formatDateShort(loan.dueDate)}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-sm btn-primary" onclick="viewLoanDetails('${loan.id}')">
                            Ver Detalles
                        </button>
                        ${loan.status !== 'paid' ? `
                            <button class="btn btn-sm btn-success" onclick="quickPayment('${loan.id}')">
                                💳 Pagar
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Save loan
 */
async function saveLoan(event) {
    event.preventDefault();

    const loanData = {
        clientId: document.getElementById('loanClient').value,
        amount: parseFloat(document.getElementById('loanAmount').value),
        interestRate: parseFloat(document.getElementById('interestRate').value) || 0,
        dueDate: document.getElementById('dueDate').value,
        description: document.getElementById('loanDescription').value
    };

    if (!loanData.clientId) {
        showNotification('Seleccione un cliente', 'error');
        return;
    }

    try {
        await API.loans.create(loanData);
        showNotification('Préstamo creado correctamente', 'success');
        closeModal('loanModal');
        document.getElementById('loanForm').reset();
        loadLoans();
    } catch (error) {
        showNotification('Error al crear préstamo: ' + error.message, 'error');
    }
}

/**
 * View loan details
 */
async function viewLoanDetails(loanId) {
    try {
        const response = await API.loans.getById(loanId);
        const loan = response.data;
        const client = allClientsMap[loan.clientId];

        let detailsHTML = `
            <div style="padding: 20px;">
                <h3>Detalles del Préstamo ${loan.id}</h3>
                <div style="margin: 20px 0;">
                    <p><strong>Cliente:</strong> ${client ? client.name : 'Desconocido'}</p>
                    <p><strong>Monto:</strong> ${formatCurrency(loan.amount)}</p>
                    <p><strong>Pagado:</strong> ${formatCurrency(loan.totalPaid)}</p>
                    <p><strong>Saldo:</strong> ${formatCurrency(loan.remainingBalance)}</p>
                    ${loan.lateFees > 0 ? `<p><strong>Mora:</strong> ${formatCurrency(loan.lateFees)}</p>` : ''}
                    <p><strong>Vencimiento:</strong> ${formatDateShort(loan.dueDate)}</p>
                    <p><strong>Estado:</strong> ${loan.status}</p>
                </div>
                
                <h4>Historial de Pagos</h4>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Monto</th>
                            <th>Método</th>
                            <th>Recibo</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${loan.payments && loan.payments.length > 0 ?
                loan.payments.map(payment => `
                                <tr>
                                    <td>${formatDateShort(payment.createdAt)}</td>
                                    <td>${formatCurrency(payment.amount)}</td>
                                    <td>${payment.paymentMethod}</td>
                                    <td>
                                        <a href="${API.payments.getReceipt(payment.id)}" target="_blank" class="btn btn-sm btn-primary">
                                            Ver Recibo
                                        </a>
                                    </td>
                                </tr>
                            `).join('') :
                '<tr><td colspan="4" class="empty-state">No hay pagos registrados</td></tr>'
            }
                    </tbody>
                </table>
            </div>
        `;

        // Show in a modal or alert (simplified version)
        alert('Ver detalles en consola');
        console.log('Loan Details:', loan);

    } catch (error) {
        showNotification('Error al cargar detalles: ' + error.message, 'error');
    }
}

/**
 * Quick payment - opens payment modal with loan pre-selected
 */
function quickPayment(loanId) {
    switchView('payments');
    setTimeout(() => {
        document.getElementById('btnNewPayment').click();
        document.getElementById('paymentLoan').value = loanId;
        // Trigger change event to load loan details
        document.getElementById('paymentLoan').dispatchEvent(new Event('change'));
    }, 100);
}

// Event listeners
document.getElementById('btnNewLoan')?.addEventListener('click', () => {
    document.getElementById('loanForm').reset();
    loadClientsForSelect();
    openModal('loanModal');
});

document.getElementById('loanForm')?.addEventListener('submit', saveLoan);
