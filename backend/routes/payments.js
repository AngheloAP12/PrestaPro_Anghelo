const express = require('express');
const router = express.Router();
const database = require('../data/database');
const lateFeesService = require('../services/lateFeesService');
const receiptService = require('../services/receiptService');
const flowService = require('../services/flowService');

// Get all payments
router.get('/', (req, res) => {
    try {
        const payments = database.getAllPayments();
        res.json({ success: true, data: payments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get payment by ID
router.get('/:id', (req, res) => {
    try {
        const payment = database.getPayment(req.params.id);
        if (!payment) {
            return res.status(404).json({ success: false, error: 'Pago no encontrado' });
        }
        res.json({ success: true, data: payment });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get payments by loan
router.get('/loan/:loanId', (req, res) => {
    try {
        const payments = database.getPaymentsByLoan(req.params.loanId);
        res.json({ success: true, data: payments });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new payment
router.post('/', (req, res) => {
    try {
        const { loanId, amount, paymentMethod, notes, cashier } = req.body;

        if (!loanId || !amount || !paymentMethod) {
            return res.status(400).json({
                success: false,
                error: 'Préstamo, monto y método de pago son requeridos'
            });
        }

        const loan = database.getLoan(loanId);
        if (!loan) {
            return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
        }

        const client = database.getClient(loan.clientId);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
        }

        // Calculate current balance
        const previousPayments = database.getPaymentsByLoan(loanId);
        const totalPaid = previousPayments.reduce((sum, p) => sum + p.amount, 0);
        const previousBalance = loan.amount - totalPaid;

        // Calculate late fees
        let lateFees = 0;
        if (loan.dueDate) {
            const feesCalc = lateFeesService.calculateLateFees(previousBalance, loan.dueDate);
            lateFees = feesCalc.lateFeeAmount;
        }

        const paymentAmount = parseFloat(amount);
        const newBalance = previousBalance - paymentAmount;

        // Create payment record
        const payment = database.addPayment({
            loanId,
            clientId: loan.clientId,
            amount: paymentAmount,
            paymentMethod,
            lateFees,
            notes: notes || '',
            cashier: cashier || 'Sistema'
        });

        // Generate receipt
        const receipt = receiptService.generateReceipt({
            clientId: client.id,
            clientName: client.name,
            clientDocument: client.document,
            loanId: loan.id,
            loanAmount: loan.amount,
            paymentAmount: paymentAmount,
            paymentMethod,
            lateFees,
            previousBalance,
            newBalance,
            cashier: cashier || 'Sistema',
            notes: notes || ''
        });

        payment.receiptNumber = receipt.receiptNumber;

        // Update cash register if open
        try {
            const cashRegister = database.getCashRegister();
            if (cashRegister.status === 'open') {
                database.addCashTransaction({
                    type: 'income',
                    amount: paymentAmount,
                    description: `Pago de préstamo ${loanId} - Cliente: ${client.name}`,
                    reference: payment.id,
                    paymentMethod
                });
            }
        } catch (error) {
            // Cash register not open, continue without error
        }

        // Update loan status if fully paid
        if (newBalance <= 0) {
            database.updateLoan(loanId, { status: 'paid' });
        }

        res.status(201).json({
            success: true,
            data: {
                payment,
                receipt,
                newBalance
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get receipt HTML
router.get('/:id/receipt', (req, res) => {
    try {
        const payment = database.getPayment(req.params.id);
        if (!payment) {
            return res.status(404).json({ success: false, error: 'Pago no encontrado' });
        }

        const loan = database.getLoan(payment.loanId);
        const client = database.getClient(payment.clientId);

        const receipt = {
            receiptNumber: payment.receiptNumber,
            date: payment.createdAt,
            dateFormatted: receiptService.formatDate(new Date(payment.createdAt)),
            client: {
                id: client.id,
                name: client.name,
                document: client.document
            },
            loan: {
                id: loan.id,
                amount: loan.amount
            },
            payment: {
                amount: payment.amount,
                method: payment.paymentMethod,
                lateFees: payment.lateFees || 0,
                totalPaid: payment.amount
            },
            balance: {
                previousBalance: 0, // Would need to calculate from payment history
                newBalance: 0 // Would need to calculate from payment history
            },
            cashier: payment.cashier,
            notes: payment.notes
        };

        const html = receiptService.generateHTMLReceipt(receipt);
        res.send(html);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create Flow payment
router.post('/flow/create', async (req, res) => {
    try {
        const { loanId, amount, email } = req.body;

        const loan = database.getLoan(loanId);
        if (!loan) {
            return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
        }

        const client = database.getClient(loan.clientId);

        const paymentData = {
            orderId: `LOAN-${loanId}-${Date.now()}`,
            subject: `Pago de préstamo - ${client.name}`,
            amount: parseFloat(amount),
            email: email || client.email
        };

        const result = await flowService.createPayment(paymentData);
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Flow payment confirmation callback
router.post('/confirm', (req, res) => {
    try {
        // Handle Flow payment confirmation
        console.log('Flow payment confirmation:', req.body);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
