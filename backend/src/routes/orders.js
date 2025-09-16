const express = require('express');
const { body } = require('express-validator');
const { createOrder, getOrders, getOrdersByCustomer } = require('../controllers/orderController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const validateOrder = [
  body('customerId').isMongoId().withMessage('Valid customer ID is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number')
];

// All order routes require authentication
router.use(requireAuth);

// Create order
router.post('/', validateOrder, createOrder);

// Get all orders
router.get('/', getOrders);

// Get orders by customer
router.get('/customer/:customerId', getOrdersByCustomer);

module.exports = router;
