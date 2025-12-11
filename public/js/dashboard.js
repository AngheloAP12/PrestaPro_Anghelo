// Dashboard module

/**
 * Load dashboard data
 */
async function loadDashboard() {
    try {
        const response = await API.reports.getDashboard();
        const stats = response.data;

        // Update statistics
        document.getElementById('totalClients').textContent = stats.totalClients;
        document.getElementById('activeLoans').textContent = stats.activeLoans;
        document.getElementById('totalLent').textContent = formatCurrency(stats.totalLent);
        document.getElementById('totalCollected').textContent = formatCurrency(stats.totalCollected);

        // Render recent payments
        renderRecentPayments(stats.recentPayments || []);
    } catch (error) {
        showNotification('Error al cargar dashboard: ' + error.message, 'error');
    }
}

/**
 * Render recent payments
 */
function renderRecentPayments(payments) {
    const container = document.getElementById('recentPayments');

    if (!payments || payments.length === 0) {
        container.innerHTML = '<p class="empty-state">No hay pagos recientes</p>';
        return;
    }

    container.innerHTML = payments.map(payment => `
        <div class="recent-item">
            <div class="recent-item-info">
                <div class="recent-item-title">Pago - ${payment.receiptNumber || payment.id}</div>
                <div class="recent-item-subtitle">
                    ${formatDate(payment.createdAt)} - ${payment.paymentMethod}
                </div>
            </div>
            <div class="recent-item-amount">${formatCurrency(payment.amount)}</div>
        </div>
    `).join('');
}

/**
 * Update date and time
 */
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    document.getElementById('dateTime').textContent = now.toLocaleDateString('es-PE', options);
}

// Update time every minute
setInterval(updateDateTime, 60000);
updateDateTime();
