// API Configuration
const config = {
    // APIperu configuration for DNI/RUC lookup
    apiperu: {
        token: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6Im1hdHRoZXd0YW5kYXlwYW4wMDdAZ21haWwuY29tIn0.N_GBdyXAljx7Qrl9h-8wX96smNwGu0Hcah-t4jKloH0',
        dniEndpoint: 'https://dniruc.apisperu.com/api/v1/dni/',
        rucEndpoint: 'https://dniruc.apisperu.com/api/v1/ruc/'
    },

    // Flow payment gateway configuration
    flow: {
        apiKey: '1FF50655-0135-4F50-9A60-774ABDBL14C7',
        secretKey: '1b7e761342e5525b8a294499bde19d29cfa76090',
        endpointBaseApi: 'https://www.flow.cl/api/payment/create'
    },

    // Business rules
    business: {
        lateFeesPercentage: 1, // 1% monthly late fee
        currency: 'PEN' // Peruvian Sol
    }
};

module.exports = config;
