const express = require('express');
const router = express.Router();
const database = require('../data/database');

// Open cash register
router.post('/cash-register/open', (req, res) => {
    try {
        const { openingBalance, cashier } = req.body;

        if (openingBalance === undefined || !cashier) {
            return res.status(400).json({
                success: false,
                error: 'Saldo inicial y cajero son requeridos'
            });
        }

        const cashRegister = database.getCashRegister();
        if (cashRegister.status === 'open') {
            return res.status(400).json({
                success: false,
                error: 'La caja ya está abierta'
            });
        }

        const result = database.openCashRegister(parseFloat(openingBalance), cashier);
        res.json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Close cash register
router.post('/cash-register/close', (req, res) => {
    try {
        const cashRegister = database.getCashRegister();
        if (cashRegister.status !== 'open') {
            return res.status(400).json({
                success: false,
                error: 'La caja no está abierta'
            });
        }

        const result = database.closeCashRegister();

        // Calculate summary
        const summary = {
            ...result,
            totalIncome: result.transactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0),
            totalExpenses: result.transactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0),
            expectedBalance: result.openingBalance +
                result.transactions
                    .filter(t => t.type === 'income')
                    .reduce((sum, t) => sum + t.amount, 0) -
                result.transactions
                    .filter(t => t.type === 'expense')
                    .reduce((sum, t) => sum + t.amount, 0)
        };

        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get cash register status
router.get('/cash-register', (req, res) => {
    try {
        const cashRegister = database.getCashRegister();

        const summary = {
            ...cashRegister,
            totalIncome: cashRegister.transactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0),
            totalExpenses: cashRegister.transactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0),
            transactionCount: cashRegister.transactions.length
        };

        res.json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Add manual transaction to cash register
router.post('/cash-register/transaction', (req, res) => {
    try {
        const { type, amount, description, paymentMethod } = req.body;

        if (!type || !amount || !description) {
            return res.status(400).json({
                success: false,
                error: 'Tipo, monto y descripción son requeridos'
            });
        }

        const transaction = database.addCashTransaction({
            type,
            amount: parseFloat(amount),
            description,
            paymentMethod: paymentMethod || 'efectivo'
        });

        res.status(201).json({ success: true, data: transaction });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get dashboard statistics
router.get('/dashboard', (req, res) => {
    try {
        const clients = database.getAllClients();
        const loans = database.getAllLoans();
        const payments = database.getAllPayments();

        const activeLoans = loans.filter(l => l.status === 'active');
        const totalLent = loans.reduce((sum, l) => sum + l.amount, 0);
        const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
        const totalOutstanding = totalLent - totalCollected;

        const stats = {
            totalClients: clients.length,
            totalLoans: loans.length,
            activeLoans: activeLoans.length,
            totalLent: totalLent.toFixed(2),
            totalCollected: totalCollected.toFixed(2),
            totalOutstanding: totalOutstanding.toFixed(2),
            recentPayments: payments.slice(-10).reverse()
        };

        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
