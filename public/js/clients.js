// Client management module

let allClients = [];

/**
 * Load all clients
 */
async function loadClients() {
    try {
        const response = await API.clients.getAll();
        allClients = response.data;
        renderClientsTable(allClients);
    } catch (error) {
        showNotification('Error al cargar clientes: ' + error.message, 'error');
    }
}

/**
 * Render clients table
 */
function renderClientsTable(clients) {
    const tbody = document.getElementById('clientsTableBody');

    if (!clients || clients.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No hay clientes registrados</td></tr>';
        return;
    }

    tbody.innerHTML = clients.map(client => `
        <tr>
            <td>${client.id}</td>
            <td><strong>${client.name}</strong></td>
            <td>${client.documentType}: ${client.document}</td>
            <td>${client.phone || '-'}</td>
            <td>${client.email || '-'}</td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-sm btn-primary" onclick="viewClientLoans('${client.id}')">
                        Ver Préstamos
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Search document (DNI/RUC) and auto-fill ALL fields
 */
async function searchDocument() {
    const documentType = document.getElementById('documentType').value;
    const documentInput = document.getElementById('document');
    const document = documentInput.value.trim();

    if (!document) {
        showNotification('Ingrese un número de documento', 'error');
        return;
    }

    // Show loading state
    const searchBtn = document.getElementById('btnSearchDocument');
    const originalText = searchBtn.innerHTML;
    searchBtn.innerHTML = '⏳ Buscando...';
    searchBtn.disabled = true;

    try {
        let response;

        if (documentType === 'DNI') {
            if (!validateDNI(document)) {
                showNotification('DNI debe tener 8 dígitos', 'error');
                searchBtn.innerHTML = originalText;
                searchBtn.disabled = false;
                return;
            }
            response = await API.clients.searchByDNI(document);
        } else if (documentType === 'RUC') {
            if (!validateRUC(document)) {
                showNotification('RUC debe tener 11 dígitos', 'error');
                searchBtn.innerHTML = originalText;
                searchBtn.disabled = false;
                return;
            }
            response = await API.clients.searchByRUC(document);
        } else {
            showNotification('Seleccione DNI o RUC para búsqueda automática', 'error');
            searchBtn.innerHTML = originalText;
            searchBtn.disabled = false;
            return;
        }

        if (response.success && response.data) {
            const data = response.data;

            // Auto-fill ALL available fields

            // Document fields (already filled, but ensure they're correct)
            document.getElementById('documentType').value = data.documentType || documentType;
            document.getElementById('document').value = data.document || document;

            // Name field - ALWAYS fill automatically
            if (data.nombreCompleto) {
                document.getElementById('clientName').value = data.nombreCompleto;
                document.getElementById('clientName').readOnly = true; // Make read-only since it's from SUNAT
            }

            // Address field - Auto-fill if available
            if (data.direccion) {
                document.getElementById('address').value = data.direccion;
            }

            // Additional info display for RUC
            if (documentType === 'RUC') {
                let additionalInfo = '';
                if (data.estado) additionalInfo += `Estado: ${data.estado}\n`;
                if (data.condicion) additionalInfo += `Condición: ${data.condicion}\n`;
                if (data.actividadEconomica) additionalInfo += `Actividad: ${data.actividadEconomica}\n`;

                if (additionalInfo) {
                    // Add to address if not already there
                    const currentAddress = document.getElementById('address').value;
                    if (!currentAddress && data.direccion) {
                        let fullAddress = data.direccion;
                        if (data.distrito) fullAddress += `, ${data.distrito}`;
                        if (data.provincia) fullAddress += `, ${data.provincia}`;
                        if (data.departamento) fullAddress += `, ${data.departamento}`;
                        document.getElementById('address').value = fullAddress;
                    }
                }
            }

            // For DNI, build complete address if available
            if (documentType === 'DNI' && !document.getElementById('address').value) {
                let fullAddress = '';
                if (data.direccion) fullAddress = data.direccion;
                if (data.distrito) fullAddress += (fullAddress ? ', ' : '') + data.distrito;
                if (data.provincia) fullAddress += (fullAddress ? ', ' : '') + data.provincia;
                if (data.departamento) fullAddress += (fullAddress ? ', ' : '') + data.departamento;

                if (fullAddress) {
                    document.getElementById('address').value = fullAddress;
                }
            }

            // Disable document fields to prevent changes
            documentInput.readOnly = true;
            document.getElementById('documentType').disabled = true;

            // Show success message
            showNotification('✅ Datos encontrados y completados automáticamente desde SUNAT', 'success');

            // Focus on email field (next field to fill manually if needed)
            document.getElementById('email').focus();

        } else {
            showNotification(response.error || 'No se encontraron datos para este documento', 'error');
            // Clear name field if search failed
            document.getElementById('clientName').value = '';
            document.getElementById('clientName').readOnly = false;
        }
    } catch (error) {
        showNotification('Error al buscar documento: ' + error.message, 'error');
        document.getElementById('clientName').readOnly = false;
    } finally {
        searchBtn.innerHTML = originalText;
        searchBtn.disabled = false;
    }
}

/**
 * Save client
 */
async function saveClient(event) {
    event.preventDefault();

    const clientData = {
        name: document.getElementById('clientName').value,
        document: document.getElementById('document').value,
        documentType: document.getElementById('documentType').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        address: document.getElementById('address').value
    };

    try {
        await API.clients.create(clientData);
        showNotification('Cliente registrado correctamente', 'success');
        closeModal('clientModal');
        document.getElementById('clientForm').reset();
        loadClients();
        loadClientsForSelect(); // Update selects
    } catch (error) {
        showNotification('Error al registrar cliente: ' + error.message, 'error');
    }
}

/**
 * View client loans
 */
function viewClientLoans(clientId) {
    // Switch to loans view and filter by client
    switchView('loans');
    // Could add filtering logic here
}

/**
 * Load clients for select dropdowns
 */
async function loadClientsForSelect() {
    try {
        const response = await API.clients.getAll();
        const clients = response.data;

        const loanClientSelect = document.getElementById('loanClient');
        if (loanClientSelect) {
            loanClientSelect.innerHTML = '<option value="">Seleccione un cliente</option>' +
                clients.map(client => `
                    <option value="${client.id}">${client.name} - ${client.document}</option>
                `).join('');
        }
    } catch (error) {
        console.error('Error loading clients for select:', error);
    }
}

/**
 * Search clients
 */
function searchClients() {
    const searchTerm = document.getElementById('clientSearch').value.toLowerCase();

    if (!searchTerm) {
        renderClientsTable(allClients);
        return;
    }

    const filtered = allClients.filter(client =>
        client.name.toLowerCase().includes(searchTerm) ||
        client.document.includes(searchTerm) ||
        (client.email && client.email.toLowerCase().includes(searchTerm))
    );

    renderClientsTable(filtered);
}

// Event listeners
document.getElementById('btnNewClient')?.addEventListener('click', () => {
    document.getElementById('clientForm').reset();
    document.getElementById('clientModalTitle').textContent = 'Nuevo Cliente';
    openModal('clientModal');
});

document.getElementById('btnSearchDocument')?.addEventListener('click', searchDocument);
document.getElementById('clientForm')?.addEventListener('submit', saveClient);
document.getElementById('clientSearch')?.addEventListener('input', debounce(searchClients, 300));
