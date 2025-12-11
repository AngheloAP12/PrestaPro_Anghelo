class ReceiptService {
    /**
     * Generate payment receipt
     * @param {Object} paymentData - Payment information
     * @returns {Object} Receipt data
     */
    generateReceipt(paymentData) {
        const receiptNumber = this.generateReceiptNumber();
        const currentDate = new Date();

        return {
            receiptNumber: receiptNumber,
            date: currentDate.toISOString(),
            dateFormatted: this.formatDate(currentDate),
            client: {
                id: paymentData.clientId,
                name: paymentData.clientName,
                document: paymentData.clientDocument
            },
            loan: {
                id: paymentData.loanId,
                amount: paymentData.loanAmount
            },
            payment: {
                amount: paymentData.paymentAmount,
                method: paymentData.paymentMethod,
                lateFees: paymentData.lateFees || 0,
                totalPaid: paymentData.paymentAmount
            },
            balance: {
                previousBalance: paymentData.previousBalance,
                newBalance: paymentData.newBalance
            },
            cashier: paymentData.cashier || 'Sistema',
            notes: paymentData.notes || ''
        };
    }

    /**
     * Generate unique receipt number
     * @returns {string} Receipt number
     */
    generateReceiptNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

        return `REC-${year}${month}${day}-${random}`;
    }

    /**
     * Format date for display
     * @param {Date} date - Date to format
     * @returns {string} Formatted date
     */
    formatDate(date) {
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('es-PE', options);
    }

    /**
     * Generate HTML receipt for printing
     * @param {Object} receipt - Receipt data
     * @returns {string} HTML receipt
     */
    generateHTMLReceipt(receipt) {
        return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Comprobante de Pago - ${receipt.receiptNumber}</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
        .header h1 { margin: 0; color: #2c3e50; }
        .receipt-number { font-size: 14px; color: #7f8c8d; margin-top: 5px; }
        .section { margin-bottom: 20px; }
        .section-title { font-weight: bold; color: #2c3e50; border-bottom: 1px solid #ecf0f1; padding-bottom: 5px; margin-bottom: 10px; }
        .info-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .info-label { font-weight: bold; }
        .total { background-color: #ecf0f1; padding: 15px; margin-top: 20px; border-radius: 5px; }
        .total-amount { font-size: 24px; font-weight: bold; color: #27ae60; text-align: right; }
        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ecf0f1; color: #7f8c8d; font-size: 12px; }
        @media print {
            body { padding: 0; }
            .no-print { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>COMPROBANTE DE PAGO</h1>
        <div class="receipt-number">N° ${receipt.receiptNumber}</div>
        <div class="receipt-number">${receipt.dateFormatted}</div>
    </div>
    
    <div class="section">
        <div class="section-title">Datos del Cliente</div>
        <div class="info-row">
            <span class="info-label">Nombre:</span>
            <span>${receipt.client.name}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Documento:</span>
            <span>${receipt.client.document}</span>
        </div>
    </div>
    
    <div class="section">
        <div class="section-title">Detalles del Pago</div>
        <div class="info-row">
            <span class="info-label">ID Préstamo:</span>
            <span>${receipt.loan.id}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Monto del Préstamo:</span>
            <span>S/ ${receipt.loan.amount.toFixed(2)}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Método de Pago:</span>
            <span>${receipt.payment.method}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Monto Pagado:</span>
            <span>S/ ${receipt.payment.amount.toFixed(2)}</span>
        </div>
        ${receipt.payment.lateFees > 0 ? `
        <div class="info-row">
            <span class="info-label">Mora:</span>
            <span style="color: #e74c3c;">S/ ${receipt.payment.lateFees.toFixed(2)}</span>
        </div>
        ` : ''}
    </div>
    
    <div class="section">
        <div class="section-title">Saldo</div>
        <div class="info-row">
            <span class="info-label">Saldo Anterior:</span>
            <span>S/ ${receipt.balance.previousBalance.toFixed(2)}</span>
        </div>
        <div class="info-row">
            <span class="info-label">Saldo Actual:</span>
            <span style="font-weight: bold; color: ${receipt.balance.newBalance === 0 ? '#27ae60' : '#e67e22'};">
                S/ ${receipt.balance.newBalance.toFixed(2)}
            </span>
        </div>
    </div>
    
    <div class="total">
        <div class="info-row">
            <span class="info-label" style="font-size: 18px;">TOTAL PAGADO:</span>
            <span class="total-amount">S/ ${receipt.payment.totalPaid.toFixed(2)}</span>
        </div>
    </div>
    
    ${receipt.notes ? `
    <div class="section">
        <div class="section-title">Notas</div>
        <p>${receipt.notes}</p>
    </div>
    ` : ''}
    
    <div class="footer">
        <p>Cajero: ${receipt.cashier}</p>
        <p>Este documento es un comprobante válido de pago</p>
        <p>PrestaPro - Sistema de Gestión de Préstamos</p>
    </div>
    
    <div class="no-print" style="text-align: center; margin-top: 20px;">
        <button onclick="window.print()" style="padding: 10px 30px; background-color: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 16px;">
            Imprimir Comprobante
        </button>
    </div>
</body>
</html>
        `;
    }
}

module.exports = new ReceiptService();
