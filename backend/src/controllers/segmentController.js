const Segment = require('../models/Segment');
const Customer = require('../models/Customer');
const { validationResult } = require('express-validator');

// Rule engine to convert segment rules to MongoDB query
const buildMongoQuery = (rules) => {
  if (!rules) return {};

  if (rules.type === 'condition') {
    const { field, operator, value } = rules;
    
    switch (operator) {
      case '>':
        return { [field]: { $gt: parseFloat(value) } };
      case '<':
        return { [field]: { $lt: parseFloat(value) } };
      case '==':
        return { [field]: field === 'isActive' ? value === 'true' : parseFloat(value) };
      case '!=':
        return { [field]: { $ne: field === 'isActive' ? value === 'true' : parseFloat(value) } };
      case 'before':
        return { [field]: { $lt: new Date(value) } };
      case 'after':
        return { [field]: { $gt: new Date(value) } };
      default:
        return {};
    }
  }

  if (rules.op === 'AND') {
    const conditions = rules.children.map(child => buildMongoQuery(child));
    return { $and: conditions };
  }

  if (rules.op === 'OR') {
    const conditions = rules.children.map(child => buildMongoQuery(child));
    return { $or: conditions };
  }

  return {};
};

// Create a new segment
const createSegment = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, rules } = req.body;
    
    const segment = new Segment({
      name,
      rules,
      createdBy: req.user.id
    });

    await segment.save();
    res.status(201).json(segment);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Preview segment audience
const previewSegment = async (req, res) => {
  try {
    const { rules } = req.body;
    
    if (!rules) {
      return res.status(400).json({ message: 'Rules are required' });
    }

    const mongoQuery = buildMongoQuery(rules);
    
    // Get count
    const count = await Customer.countDocuments(mongoQuery);
    
    // Get sample customers (limit to 10 for preview)
    const sampleCustomers = await Customer.find(mongoQuery)
      .limit(10)
      .select('name email totalSpend visits lastOrderAt isActive');

    res.json({
      count,
      sampleCustomers,
      query: mongoQuery // For debugging
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all segments for the authenticated user
const getSegments = async (req, res) => {
  try {
    const segments = await Segment.find({ createdBy: req.user.id })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(segments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get segment by ID
const getSegmentById = async (req, res) => {
  try {
    const segment = await Segment.findOne({ 
      _id: req.params.id, 
      createdBy: req.user.id 
    }).populate('createdBy', 'name email');
    
    if (!segment) {
      return res.status(404).json({ message: 'Segment not found' });
    }

    // Get current audience count
    const mongoQuery = buildMongoQuery(segment.rules);
    const audienceCount = await Customer.countDocuments(mongoQuery);

    res.json({
      ...segment.toObject(),
      currentAudienceCount: audienceCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get customers matching a segment
const getSegmentCustomers = async (segmentId) => {
  try {
    const segment = await Segment.findById(segmentId);
    if (!segment) return [];

    const mongoQuery = buildMongoQuery(segment.rules);
    return await Customer.find(mongoQuery);
  } catch (error) {
    console.error('Error getting segment customers:', error);
    return [];
  }
};

module.exports = {
  createSegment,
  previewSegment,
  getSegments,
  getSegmentById,
  getSegmentCustomers,
  buildMongoQuery
};
