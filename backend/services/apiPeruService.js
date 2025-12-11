const config = require('../config/config');

class ApiPeruService {
    /**
     * Search for person by DNI from SUNAT/RENIEC
     * @param {string} dni - DNI number (8 digits)
     * @returns {Promise<Object>} Person data from SUNAT
     */
    async searchByDNI(dni) {
        try {
            // Validate DNI format
            if (!/^\d{8}$/.test(dni)) {
                return {
                    success: false,
                    error: 'El DNI debe tener exactamente 8 dígitos'
                };
            }

            const response = await fetch(`${config.apiperu.dniEndpoint}${dni}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${config.apiperu.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 404) {
                    return {
                        success: false,
                        error: 'DNI no encontrado en RENIEC. Verifique el número ingresado.'
                    };
                }
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // Validate that we received valid data
            if (!data || !data.nombres) {
                return {
                    success: false,
                    error: 'No se encontraron datos para este DNI'
                };
            }

            // Return complete data for automatic form filling
            return {
                success: true,
                data: {
                    documentType: 'DNI',
                    document: data.dni || dni,
                    nombres: data.nombres || '',
                    apellidoPaterno: data.apellidoPaterno || '',
                    apellidoMaterno: data.apellidoMaterno || '',
                    nombreCompleto: `${data.nombres || ''} ${data.apellidoPaterno || ''} ${data.apellidoMaterno || ''}`.trim(),
                    // Additional fields that might be available
                    direccion: data.direccion || '',
                    ubigeo: data.ubigeo || '',
                    departamento: data.departamento || '',
                    provincia: data.provincia || '',
                    distrito: data.distrito || ''
                }
            };
        } catch (error) {
            console.error('Error searching DNI:', error);
            return {
                success: false,
                error: `Error al consultar DNI: ${error.message}`
            };
        }
    }

    /**
     * Search for company by RUC from SUNAT
     * @param {string} ruc - RUC number (11 digits)
     * @returns {Promise<Object>} Company data from SUNAT
     */
    async searchByRUC(ruc) {
        try {
            // Validate RUC format
            if (!/^\d{11}$/.test(ruc)) {
                return {
                    success: false,
                    error: 'El RUC debe tener exactamente 11 dígitos'
                };
            }

            const response = await fetch(`${config.apiperu.rucEndpoint}${ruc}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${config.apiperu.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 404) {
                    return {
                        success: false,
                        error: 'RUC no encontrado en SUNAT. Verifique el número ingresado.'
                    };
                }
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // Validate that we received valid data
            if (!data || !data.razonSocial) {
                return {
                    success: false,
                    error: 'No se encontraron datos para este RUC'
                };
            }

            // Return complete data for automatic form filling
            return {
                success: true,
                data: {
                    documentType: 'RUC',
                    document: data.ruc || ruc,
                    nombreCompleto: data.razonSocial || '',
                    razonSocial: data.razonSocial || '',
                    direccion: data.direccion || '',
                    estado: data.estado || '',
                    condicion: data.condicion || '',
                    // Additional fields
                    ubigeo: data.ubigeo || '',
                    departamento: data.departamento || '',
                    provincia: data.provincia || '',
                    distrito: data.distrito || '',
                    nombreComercial: data.nombreComercial || '',
                    tipo: data.tipo || '',
                    fechaInscripcion: data.fechaInscripcion || '',
                    actividadEconomica: data.actividadEconomica || ''
                }
            };
        } catch (error) {
            console.error('Error searching RUC:', error);
            return {
                success: false,
                error: `Error al consultar RUC: ${error.message}`
            };
        }
    }
}

module.exports = new ApiPeruService();
