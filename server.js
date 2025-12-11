const express = require('express');
const path = require('path');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Import routes
const clientsRouter = require('./backend/routes/clients');
const loansRouter = require('./backend/routes/loans');
const paymentsRouter = require('./backend/routes/payments');
const reportsRouter = require('./backend/routes/reports');

// Use routes
app.use('/api/clients', clientsRouter);
app.use('/api/loans', loansRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/reports', reportsRouter);

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor PrestaPro ejecutándose en http://localhost:${PORT}`);
});
