const express = require('express');
const router = express.Router();
const database = require('../data/database');
const apiPeruService = require('../services/apiPeruService');

// Get all clients
router.get('/', (req, res) => {
    try {
        const clients = database.getAllClients();
        res.json({ success: true, data: clients });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get client by ID
router.get('/:id', (req, res) => {
    try {
        const client = database.getClient(req.params.id);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
        }
        res.json({ success: true, data: client });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search by DNI
router.get('/search/dni/:dni', async (req, res) => {
    try {
        const result = await apiPeruService.searchByDNI(req.params.dni);
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search by RUC
router.get('/search/ruc/:ruc', async (req, res) => {
    try {
        const result = await apiPeruService.searchByRUC(req.params.ruc);
        res.json(result);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Create new client
router.post('/', (req, res) => {
    try {
        const { name, document, documentType, email, phone, address } = req.body;

        if (!name || !document || !documentType) {
            return res.status(400).json({
                success: false,
                error: 'Nombre, documento y tipo de documento son requeridos'
            });
        }

        const client = database.addClient({
            name,
            document,
            documentType,
            email: email || '',
            phone: phone || '',
            address: address || ''
        });

        res.status(201).json({ success: true, data: client });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update client
router.put('/:id', (req, res) => {
    try {
        const client = database.updateClient(req.params.id, req.body);
        if (!client) {
            return res.status(404).json({ success: false, error: 'Cliente no encontrado' });
        }
        res.json({ success: true, data: client });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
