// API service for backend communication

const API = {
    baseURL: '/api',

    // Helper method for fetch requests
    async request(endpoint, options = {}) {
        try {
            const response = await fetch(`${this.baseURL}${endpoint}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers
                },
                ...options
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la solicitud');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Client endpoints
    clients: {
        getAll: () => API.request('/clients'),
        getById: (id) => API.request(`/clients/${id}`),
        searchByDNI: (dni) => API.request(`/clients/search/dni/${dni}`),
        searchByRUC: (ruc) => API.request(`/clients/search/ruc/${ruc}`),
        create: (data) => API.request('/clients', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
        update: (id, data) => API.request(`/clients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        })
    },

    // Loan endpoints
    loans: {
        getAll: () => API.request('/loans'),
        getById: (id) => API.request(`/loans/${id}`),
        getByClient: (clientId) => API.request(`/loans/client/${clientId}`),
        create: (data) => API.request('/loans', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
        update: (id, data) => API.request(`/loans/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        })
    },

    // Payment endpoints
    payments: {
        getAll: () => API.request('/payments'),
        getById: (id) => API.request(`/payments/${id}`),
        getByLoan: (loanId) => API.request(`/payments/loan/${loanId}`),
        create: (data) => API.request('/payments', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
        getReceipt: (id) => `/api/payments/${id}/receipt`,
        createFlowPayment: (data) => API.request('/payments/flow/create', {
            method: 'POST',
            body: JSON.stringify(data)
        })
    },

    // Reports endpoints
    reports: {
        getDashboard: () => API.request('/reports/dashboard'),
        getCashRegister: () => API.request('/reports/cash-register'),
        openCashRegister: (data) => API.request('/reports/cash-register/open', {
            method: 'POST',
            body: JSON.stringify(data)
        }),
        closeCashRegister: () => API.request('/reports/cash-register/close', {
            method: 'POST'
        }),
        addTransaction: (data) => API.request('/reports/cash-register/transaction', {
            method: 'POST',
            body: JSON.stringify(data)
        })
    }
};
