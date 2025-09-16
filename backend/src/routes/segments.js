const express = require('express');
const { body } = require('express-validator');
const { createSegment, previewSegment, getSegments, getSegmentById } = require('../controllers/segmentController');
const { requireAuth } = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const validateSegment = [
  body('name').trim().notEmpty().withMessage('Segment name is required'),
  body('rules').notEmpty().withMessage('Segment rules are required')
];

const validatePreview = [
  body('rules').notEmpty().withMessage('Rules are required for preview')
];

// All segment routes require authentication
router.use(requireAuth);

// Create segment
router.post('/', validateSegment, createSegment);

// Preview segment audience
router.post('/preview', validatePreview, previewSegment);

// Get all segments
router.get('/', getSegments);

// Get segment by ID
router.get('/:id', getSegmentById);

module.exports = router;
