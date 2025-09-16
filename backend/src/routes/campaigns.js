const express = require('express');
const { body } = require('express-validator');
const { createCampaign, getCampaigns, getCampaignById } = require('../controllers/campaignController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const validateCampaign = [
  body('name').trim().notEmpty().withMessage('Campaign name is required'),
  body('segmentId').isMongoId().withMessage('Valid segment ID is required'),
  body('template').trim().notEmpty().withMessage('Message template is required')
];

// All campaign routes require authentication
router.use(requireAuth);

// Create campaign
router.post('/', validateCampaign, createCampaign);

// Get all campaigns
router.get('/', getCampaigns);

// Get campaign by ID
router.get('/:id', getCampaignById);

module.exports = router;
