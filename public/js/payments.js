// Payments management module

let allPayments = [];
let activeLoansForPayment = [];

/**
 * Load all payments
 */
async function loadPayments() {
    try {
        const [paymentsResponse, clientsResponse, loansResponse] = await Promise.all([
            API.payments.getAll(),
            API.clients.getAll(),
            API.loans.getAll()
        ]);

        allPayments = paymentsResponse.data;

        // Create maps for quick lookup
        const clientsMap = {};
        clientsResponse.data.forEach(client => {
            clientsMap[client.id] = client;
        });

        const loansMap = {};
        loansResponse.data.forEach(loan => {
            loansMap[loan.id] = loan;
        });

        renderPaymentsTable(allPayments, clientsMap, loansMap);
    } catch (error) {
        showNotification('Error al cargar pagos: ' + error.message, 'error');
    }
}

/**
 * Render payments table
 */
function renderPaymentsTable(payments, clientsMap, loansMap) {
    const tbody = document.getElementById('paymentsTableBody');

    if (!payments || payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay pagos registrados</td></tr>';
        return;
    }

    tbody.innerHTML = payments.map(payment => {
        const client = clientsMap[payment.clientId];
        const clientName = client ? client.name : 'Desconocido';

        return `
            <tr>
                <td><strong>${payment.receiptNumber || payment.id}</strong></td>
                <td>${formatDateShort(payment.createdAt)}</td>
                <td>${clientName}</td>
                <td>${payment.loanId}</td>
                <td class="amount amount-positive">${formatCurrency(payment.amount)}</td>
                <td>${payment.paymentMethod}</td>
                <td>
                    <div class="table-actions">
                        <a href="${API.payments.getReceipt(payment.id)}" target="_blank" class="btn btn-sm btn-primary">
                            📄 Ver Recibo
                        </a>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Load active loans for payment select
 */
async function loadLoansForPayment() {
    try {
        const response = await API.loans.getAll();
        const loans = response.data.filter(loan => loan.status === 'active');
        activeLoansForPayment = loans;

        const paymentLoanSelect = document.getElementById('paymentLoan');
        if (paymentLoanSelect) {
            paymentLoanSelect.innerHTML = '<option value="">Seleccione un préstamo</option>' +
                loans.map(loan => {
                    const client = allClientsMap[loan.clientId];
                    const clientName = client ? client.name : 'Desconocido';
                    return `
                        <option value="${loan.id}">
                            ${loan.id} - ${clientName} - Saldo: ${formatCurrency(loan.totalWithFees || loan.remainingBalance)}
                        </option>
                    `;
                }).join('');
        }
    } catch (error) {
        console.error('Error loading loans for payment:', error);
    }
}

/**
 * Handle loan selection in payment form
 */
async function handleLoanSelection() {
    const loanId = document.getElementById('paymentLoan').value;
    const detailsDiv = document.getElementById('loanDetails');

    if (!loanId) {
        detailsDiv.style.display = 'none';
        return;
    }

    try {
        const response = await API.loans.getById(loanId);
        const loan = response.data;
        const client = allClientsMap[loan.clientId];

        // Update details
        document.getElementById('detailClient').textContent = client ? client.name : 'Desconocido';
        document.getElementById('detailAmount').textContent = formatCurrency(loan.amount);
        document.getElementById('detailBalance').textContent = formatCurrency(loan.remainingBalance);

        if (loan.lateFees > 0) {
            document.getElementById('detailLateFees').textContent = formatCurrency(loan.lateFees);
            document.getElementById('detailLateFeesContainer').style.display = 'flex';
        } else {
            document.getElementById('detailLateFeesContainer').style.display = 'none';
        }

        document.getElementById('detailTotal').textContent = formatCurrency(loan.totalWithFees);

        // Set suggested payment amount
        document.getElementById('paymentAmount').value = loan.totalWithFees.toFixed(2);

        detailsDiv.style.display = 'block';
    } catch (error) {
        showNotification('Error al cargar detalles del préstamo: ' + error.message, 'error');
    }
}

/**
 * Save payment
 */
async function savePayment(event) {
    event.preventDefault();

    const loanId = document.getElementById('paymentLoan').value;
    const amount = parseFloat(document.getElementById('paymentAmount').value);
    const paymentMethod = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('paymentNotes').value;

    if (!loanId) {
        showNotification('Seleccione un préstamo', 'error');
        return;
    }

    if (amount <= 0) {
        showNotification('El monto debe ser mayor a 0', 'error');
        return;
    }

    // Check if using Flow payment gateway
    if (paymentMethod === 'flow') {
        try {
            const loan = activeLoansForPayment.find(l => l.id === loanId);
            const client = allClientsMap[loan.clientId];

            const flowResponse = await API.payments.createFlowPayment({
                loanId: loanId,
                amount: amount,
                email: client.email || 'cliente@example.com'
            });

            if (flowResponse.success && flowResponse.data.url) {
                // Redirect to Flow payment page
                window.open(flowResponse.data.url, '_blank');
                showNotification('Redirigiendo a pasarela de pago Flow...', 'info');
            } else {
                showNotification('Error al crear pago en Flow', 'error');
            }
            return;
        } catch (error) {
            showNotification('Error al procesar pago Flow: ' + error.message, 'error');
            return;
        }
    }

    // Regular payment processing
    const paymentData = {
        loanId: loanId,
        amount: amount,
        paymentMethod: paymentMethod,
        notes: notes,
        cashier: 'Sistema'
    };

    try {
        const response = await API.payments.create(paymentData);
        showNotification('Pago registrado correctamente', 'success');

        // Open receipt in new window
        if (response.data.payment && response.data.payment.id) {
            window.open(API.payments.getReceipt(response.data.payment.id), '_blank');
        }

        closeModal('paymentModal');
        document.getElementById('paymentForm').reset();
        document.getElementById('loanDetails').style.display = 'none';

        loadPayments();
        loadLoans(); // Refresh loans to update balances
        loadDashboard(); // Refresh dashboard
    } catch (error) {
        showNotification('Error al registrar pago: ' + error.message, 'error');
    }
}

// Event listeners
document.getElementById('btnNewPayment')?.addEventListener('click', () => {
    document.getElementById('paymentForm').reset();
    document.getElementById('loanDetails').style.display = 'none';
    loadLoansForPayment();
    openModal('paymentModal');
});

document.getElementById('paymentLoan')?.addEventListener('change', handleLoanSelection);
document.getElementById('paymentForm')?.addEventListener('submit', savePayment);
