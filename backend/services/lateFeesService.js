const config = require('../config/config');

class LateFeesService {
    /**
     * Calculate late fees based on months overdue
     * @param {number} amount - Original debt amount
     * @param {Date} dueDate - Due date of the payment
     * @returns {Object} Late fees calculation
     */
    calculateLateFees(amount, dueDate) {
        const today = new Date();
        const due = new Date(dueDate);

        // Calculate months difference
        const monthsDiff = this.getMonthsDifference(due, today);

        if (monthsDiff <= 0) {
            return {
                monthsOverdue: 0,
                lateFeePercentage: 0,
                lateFeeAmount: 0,
                totalAmount: amount
            };
        }

        const lateFeePercentage = config.business.lateFeesPercentage * monthsDiff;
        const lateFeeAmount = (amount * lateFeePercentage) / 100;
        const totalAmount = amount + lateFeeAmount;

        return {
            monthsOverdue: monthsDiff,
            lateFeePercentage: lateFeePercentage,
            lateFeeAmount: parseFloat(lateFeeAmount.toFixed(2)),
            totalAmount: parseFloat(totalAmount.toFixed(2))
        };
    }

    /**
     * Get difference in months between two dates
     * @param {Date} date1 - First date
     * @param {Date} date2 - Second date
     * @returns {number} Months difference
     */
    getMonthsDifference(date1, date2) {
        const months = (date2.getFullYear() - date1.getFullYear()) * 12;
        return months + date2.getMonth() - date1.getMonth();
    }

    /**
     * Check if payment is overdue
     * @param {Date} dueDate - Due date
     * @returns {boolean} Is overdue
     */
    isOverdue(dueDate) {
        const today = new Date();
        const due = new Date(dueDate);
        return today > due;
    }
}

module.exports = new LateFeesService();
