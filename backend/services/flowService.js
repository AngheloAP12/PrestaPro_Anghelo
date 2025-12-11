const crypto = require('crypto');
const config = require('../config/config');

class FlowService {
    /**
     * Generate signature for Flow API
     * @param {Object} params - Payment parameters
     * @returns {string} Signature
     */
    generateSignature(params) {
        const keys = Object.keys(params).sort();
        let toSign = '';

        keys.forEach(key => {
            toSign += key + params[key];
        });

        const hmac = crypto.createHmac('sha256', config.flow.secretKey);
        hmac.update(toSign);
        return hmac.digest('hex');
    }

    /**
     * Create payment order in Flow
     * @param {Object} paymentData - Payment information
     * @returns {Promise<Object>} Payment order response
     */
    async createPayment(paymentData) {
        try {
            const params = {
                apiKey: config.flow.apiKey,
                commerceOrder: paymentData.orderId,
                subject: paymentData.subject,
                currency: config.business.currency,
                amount: paymentData.amount,
                email: paymentData.email,
                urlConfirmation: paymentData.urlConfirmation || 'http://localhost:3000/api/payments/confirm',
                urlReturn: paymentData.urlReturn || 'http://localhost:3000/payment-success'
            };

            params.s = this.generateSignature(params);

            const formBody = Object.keys(params)
                .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(params[key]))
                .join('&');

            const response = await fetch(config.flow.endpointBaseApi, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: formBody
            });

            if (!response.ok) {
                throw new Error(`Error en Flow: ${response.statusText}`);
            }

            const data = await response.json();
            return {
                success: true,
                data: data
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new FlowService();
