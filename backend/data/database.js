// In-memory database (for demonstration purposes)
// In production, replace with a real database like MongoDB, PostgreSQL, etc.

class Database {
    constructor() {
        this.clients = [];
        this.loans = [];
        this.payments = [];
        this.cashRegister = {
            openingBalance: 0,
            currentBalance: 0,
            transactions: [],
            openedAt: null,
            closedAt: null,
            status: 'closed' // 'open' or 'closed'
        };
    }

    // Client operations
    addClient(client) {
        const newClient = {
            id: this.generateId('CLI'),
            ...client,
            createdAt: new Date().toISOString()
        };
        this.clients.push(newClient);
        return newClient;
    }

    getClient(id) {
        return this.clients.find(c => c.id === id);
    }

    getAllClients() {
        return this.clients;
    }

    updateClient(id, updates) {
        const index = this.clients.findIndex(c => c.id === id);
        if (index !== -1) {
            this.clients[index] = { ...this.clients[index], ...updates };
            return this.clients[index];
        }
        return null;
    }

    // Loan operations
    addLoan(loan) {
        const newLoan = {
            id: this.generateId('LOAN'),
            ...loan,
            createdAt: new Date().toISOString(),
            status: 'active' // active, paid, overdue
        };
        this.loans.push(newLoan);
        return newLoan;
    }

    getLoan(id) {
        return this.loans.find(l => l.id === id);
    }

    getLoansByClient(clientId) {
        return this.loans.filter(l => l.clientId === clientId);
    }

    getAllLoans() {
        return this.loans;
    }

    updateLoan(id, updates) {
        const index = this.loans.findIndex(l => l.id === id);
        if (index !== -1) {
            this.loans[index] = { ...this.loans[index], ...updates };
            return this.loans[index];
        }
        return null;
    }

    // Payment operations
    addPayment(payment) {
        const newPayment = {
            id: this.generateId('PAY'),
            ...payment,
            createdAt: new Date().toISOString()
        };
        this.payments.push(newPayment);
        return newPayment;
    }

    getPayment(id) {
        return this.payments.find(p => p.id === id);
    }

    getPaymentsByLoan(loanId) {
        return this.payments.filter(p => p.loanId === loanId);
    }

    getAllPayments() {
        return this.payments;
    }

    // Cash register operations
    openCashRegister(openingBalance, cashier) {
        this.cashRegister = {
            openingBalance: openingBalance,
            currentBalance: openingBalance,
            transactions: [],
            openedAt: new Date().toISOString(),
            closedAt: null,
            status: 'open',
            cashier: cashier
        };
        return this.cashRegister;
    }

    closeCashRegister() {
        this.cashRegister.closedAt = new Date().toISOString();
        this.cashRegister.status = 'closed';
        return this.cashRegister;
    }

    addCashTransaction(transaction) {
        if (this.cashRegister.status !== 'open') {
            throw new Error('La caja debe estar abierta para registrar transacciones');
        }

        const newTransaction = {
            id: this.generateId('TRX'),
            ...transaction,
            timestamp: new Date().toISOString()
        };

        this.cashRegister.transactions.push(newTransaction);

        if (transaction.type === 'income') {
            this.cashRegister.currentBalance += transaction.amount;
        } else if (transaction.type === 'expense') {
            this.cashRegister.currentBalance -= transaction.amount;
        }

        return newTransaction;
    }

    getCashRegister() {
        return this.cashRegister;
    }

    // Utility functions
    generateId(prefix) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `${prefix}-${timestamp}-${random}`;
    }
}

module.exports = new Database();
