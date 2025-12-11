const express = require('express');
const router = express.Router();
const database = require('../data/database');
const lateFeesService = require('../services/lateFeesService');

// Get all loans
router.get('/', (req, res) => {
    try {
        const loans = database.getAllLoans();

        // Add late fees calculation to each loan
        const loansWithFees = loans.map(loan => {
            const payments = database.getPaymentsByLoan(loan.id);
            const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
            const remainingBalance = loan.amount - totalPaid;

            let lateFees = { monthsOverdue: 0, lateFeeAmount: 0, totalAmount: remainingBalance };
            if (remainingBalance > 0 && loan.dueDate) {
                lateFees = lateFeesService.calculateLateFees(remainingBalance, loan.dueDate);
            }

            return {
                ...loan,
                totalPaid,
                remainingBalance,
                lateFees: lateFees.lateFeeAmount,
                totalWithFees: lateFees.totalAmount,
                monthsOverdue: lateFees.monthsOverdue,
                isOverdue: lateFeesService.isOverdue(loan.dueDate)
            };
        });

        res.json({ success: true, data: loansWithFees });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get loan by ID
router.get('/:id', (req, res) => {
    try {
        const loan = database.getLoan(req.params.id);
        if (!loan) {
            return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
        }

        const payments = database.getPaymentsByLoan(loan.id);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const remainingBalance = loan.amount - totalPaid;

        let lateFees = { monthsOverdue: 0, lateFeeAmount: 0, totalAmount: remainingBalance };
        if (remainingBalance > 0 && loan.dueDate) {
            lateFees = lateFeesService.calculateLateFees(remainingBalance, loan.dueDate);
        }

        res.json({
            success: true,
            data: {
                ...loan,
                payments,
                totalPaid,
                remainingBalance,
                lateFees: lateFees.lateFeeAmount,
                totalWithFees: lateFees.totalAmount,
                monthsOverdue: lateFees.monthsOverdue,
                isOverdue: lateFeesService.isOverdue(loan.dueDate)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get loans by client
router.get('/client/:clientId', (req, res) => {
    try {
        const loans = database.getLoansByClient(req.params.clientId);
        res.json({ success: true, data: loans });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new loan
router.post('/', (req, res) => {
    try {
        const { clientId, amount, interestRate, dueDate, description } = req.body;

        if (!clientId || !amount || !dueDate) {
            return res.status(400).json({
                success: false,
                error: 'Cliente, monto y fecha de vencimiento son requeridos'
            });
        }

        const client = database.getClient(clientId);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
        }

        const loan = database.addLoan({
            clientId,
            amount: parseFloat(amount),
            interestRate: parseFloat(interestRate) || 0,
            dueDate,
            description: description || '',
            status: 'active'
        });

        res.status(201).json({ success: true, data: loan });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update loan
router.put('/:id', (req, res) => {
    try {
        const loan = database.updateLoan(req.params.id, req.body);
        if (!loan) {
            return res.status(404).json({ success: false, error: 'Préstamo no encontrado' });
        }
        res.json({ success: true, data: loan });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
