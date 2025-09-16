const CommunicationLog = require('../models/CommunicationLog');
const Campaign = require('../models/Campaign');

// Handle delivery receipt webhook (simulated vendor callback)
const handleDeliveryReceipt = async (req, res) => {
  try {
    const { logId, status, timestamp } = req.body;
    
    if (!logId || !status) {
      return res.status(400).json({ message: 'Missing required fields: logId, status' });
    }

    if (!['SENT', 'FAILED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be SENT or FAILED' });
    }

    // Update communication log
    const log = await CommunicationLog.findByIdAndUpdate(
      logId,
      { 
        status,
        updatedAt: timestamp || new Date()
      },
      { new: true }
    );

    if (!log) {
      return res.status(404).json({ message: 'Communication log not found' });
    }

    // Check if all logs for this campaign are completed
    const pendingLogs = await CommunicationLog.countDocuments({
      campaignId: log.campaignId,
      status: 'PENDING'
    });

    // If no pending logs, update campaign status
    if (pendingLogs === 0) {
      const failedLogs = await CommunicationLog.countDocuments({
        campaignId: log.campaignId,
        status: 'FAILED'
      });

      const campaignStatus = failedLogs === 0 ? 'SENT' : 'SENT'; // Mark as sent even with some failures
      
      await Campaign.findByIdAndUpdate(log.campaignId, { status: campaignStatus });
    }

    res.json({ 
      message: 'Delivery receipt processed successfully',
      log 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get delivery statistics for a campaign
const getDeliveryStats = async (req, res) => {
  try {
    const { campaignId } = req.params;
    
    const stats = await CommunicationLog.aggregate([
      { $match: { campaignId: mongoose.Types.ObjectId(campaignId) } },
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

    // Calculate delivery rate
    const total = statsObj.pending + statsObj.sent + statsObj.failed;
    const deliveryRate = total > 0 ? ((statsObj.sent / total) * 100).toFixed(2) : 0;

    res.json({
      stats: statsObj,
      total,
      deliveryRate: parseFloat(deliveryRate)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Retry failed deliveries
const retryFailedDeliveries = async (req, res) => {
  try {
    const { campaignId } = req.params;
    
    // Find failed logs
    const failedLogs = await CommunicationLog.find({
      campaignId,
      status: 'FAILED'
    });

    if (failedLogs.length === 0) {
      return res.json({ message: 'No failed deliveries to retry' });
    }

    // Reset status to pending
    await CommunicationLog.updateMany(
      { campaignId, status: 'FAILED' },
      { status: 'PENDING' }
    );

    // Simulate delivery for retry
    setTimeout(() => {
      const { simulateDelivery } = require('./campaignController');
      simulateDelivery(campaignId);
    }, 1000);

    res.json({ 
      message: `Retrying ${failedLogs.length} failed deliveries`,
      count: failedLogs.length 
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  handleDeliveryReceipt,
  getDeliveryStats,
  retryFailedDeliveries
};
