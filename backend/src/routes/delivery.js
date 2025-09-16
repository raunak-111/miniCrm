const express = require('express');
const { body } = require('express-validator');
const { handleDeliveryReceipt, getDeliveryStats, retryFailedDeliveries } = require('../controllers/deliveryController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

// Validation middleware for delivery receipt
const validateDeliveryReceipt = [
  body('logId').isMongoId().withMessage('Valid log ID is required'),
  body('status').isIn(['SENT', 'FAILED']).withMessage('Status must be SENT or FAILED'),
  body('timestamp').optional().isISO8601().withMessage('Timestamp must be a valid date')
];

// Handle delivery receipt (webhook simulation)
router.post('/receipt', validateDeliveryReceipt, handleDeliveryReceipt);

// Protected routes (require authentication)
router.use(requireAuth);

// Get delivery statistics for a campaign
router.get('/stats/:campaignId', getDeliveryStats);

// Retry failed deliveries for a campaign
router.post('/retry/:campaignId', retryFailedDeliveries);

module.exports = router;
