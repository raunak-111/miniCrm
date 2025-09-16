const express = require('express');
const { body } = require('express-validator');
const { createCustomer, getCustomers, getCustomerById } = require('../controllers/customerController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const validateCustomer = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').optional().trim()
];

// All customer routes require authentication
router.use(requireAuth);

// Create customer
router.post('/', validateCustomer, createCustomer);

// Get all customers
router.get('/', getCustomers);

// Get customer by ID
router.get('/:id', getCustomerById);

module.exports = router;
