const Campaign = require('../models/Campaign');
const CommunicationLog = require('../models/CommunicationLog');
const { getSegmentCustomers } = require('./segmentController');
const { validationResult } = require('express-validator');

// Create a new campaign
const createCampaign = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, segmentId, template } = req.body;
    
    // Get customers matching the segment
    const customers = await getSegmentCustomers(segmentId);
    
    const campaign = new Campaign({
      name,
      segmentId,
      template,
      audienceSize: customers.length,
      createdBy: req.user.id
    });

    await campaign.save();

    // Create communication logs for each customer
    const communicationLogs = customers.map(customer => ({
      campaignId: campaign._id,
      customerId: customer._id,
      message: template,
      status: 'PENDING'
    }));

    if (communicationLogs.length > 0) {
      await CommunicationLog.insertMany(communicationLogs);
      
      // Simulate delivery process
      setTimeout(() => simulateDelivery(campaign._id), 1000);
    }

    await campaign.populate('segmentId', 'name');
    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Simulate campaign delivery
const simulateDelivery = async (campaignId) => {
  try {
    const logs = await CommunicationLog.find({ campaignId, status: 'PENDING' });
    
    for (const log of logs) {
      // Simulate 90% success rate
      const isSuccess = Math.random() < 0.9;
      
      log.status = isSuccess ? 'SENT' : 'FAILED';
      await log.save();
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Update campaign status
    const failedCount = await CommunicationLog.countDocuments({ 
      campaignId, 
      status: 'FAILED' 
    });
    
    const campaign = await Campaign.findById(campaignId);
    if (campaign) {
      campaign.status = failedCount === 0 ? 'SENT' : 'SENT'; // Even with some failures, mark as sent
      await campaign.save();
    }

    console.log(`Campaign ${campaignId} delivery simulation completed`);
  } catch (error) {
    console.error('Error in delivery simulation:', error);
    
    // Mark campaign as failed
    await Campaign.findByIdAndUpdate(campaignId, { status: 'FAILED' });
  }
};

// Get all campaigns for the authenticated user
const getCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ createdBy: req.user.id })
      .populate('segmentId', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    // Get stats for each campaign
    const campaignsWithStats = await Promise.all(
      campaigns.map(async (campaign) => {
        const stats = await CommunicationLog.aggregate([
          { $match: { campaignId: campaign._id } },
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 }
            }
          }
        ]);

        const statsObj = stats.reduce((acc, stat) => {
          acc[stat._id.toLowerCase()] = stat.count;
          return acc;
        }, { pending: 0, sent: 0, failed: 0 });

        return {
          ...campaign.toObject(),
          stats: statsObj
        };
      })
    );

    res.json(campaignsWithStats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get campaign by ID with detailed logs
const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    })
      .populate('segmentId', 'name rules')
      .populate('createdBy', 'name email');

    if (!campaign) {
      return res.status(404).json({ message: 'Campaign not found' });
    }

    // Get communication logs with customer details
    const logs = await CommunicationLog.find({ campaignId: campaign._id })
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });

    // Get stats
    const stats = await CommunicationLog.aggregate([
      { $match: { campaignId: campaign._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statsObj = stats.reduce((acc, stat) => {
      acc[stat._id.toLowerCase()] = stat.count;
      return acc;
    }, { pending: 0, sent: 0, failed: 0 });

    res.json({
      campaign,
      logs,
      stats: statsObj
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createCampaign,
  getCampaigns,
  getCampaignById,
  simulateDelivery
};
