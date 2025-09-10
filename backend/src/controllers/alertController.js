const Alert = require('../models/Alert');
const User = require('../models/User');
const { sendAlertNotification, sendEmergencyNotification } = require('../utils/sendNotification');

// Create alert
const createAlert = async (req, res) => {
  try {
    const alertData = req.body;
    
    // Set creator
    alertData.createdBy = req.user._id;
    
    // Set default values
    if (!alertData.validFrom) {
      alertData.validFrom = new Date();
    }
    
    if (!alertData.targetAudience.roles) {
      alertData.targetAudience.roles = ['all'];
    }

    // Create alert
    const alert = await Alert.create(alertData);

    // If alert is active, send notifications
    if (alert.status === 'active') {
      await sendAlertToTargetUsers(alert);
    }

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: {
        alert
      }
    });
  } catch (error) {
    console.error('Create alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create alert',
      error: error.message
    });
  }
};

// Get all alerts
const getAllAlerts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      severity,
      priority,
      status,
      state,
      district,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by severity
    if (severity) {
      query.severity = severity;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by location
    if (state) {
      query['scope.locations.state'] = state;
    }
    if (district) {
      query['scope.locations.district'] = district;
    }

    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Role-based filtering
    if (req.user.role === 'citizen') {
      // Citizens can only see public alerts
      query.isPublic = true;
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const alerts = await Alert.find(query)
      .populate('createdBy', 'name email phone role')
      .populate('approvedBy', 'name email phone role')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Alert.countDocuments(query);

    res.json({
      success: true,
      data: {
        alerts,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalAlerts: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get alerts',
      error: error.message
    });
  }
};

// Get alert by ID
const getAlertById = async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await Alert.findById(id)
      .populate('createdBy', 'name email phone role')
      .populate('approvedBy', 'name email phone role')
      .populate('responses.user', 'name email phone role');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'citizen' && !alert.isPublic) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: {
        alert
      }
    });
  } catch (error) {
    console.error('Get alert by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get alert',
      error: error.message
    });
  }
};

// Update alert
const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const alert = await Alert.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email phone role');

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // If alert status changed to active, send notifications
    if (updates.status === 'active' && alert.status === 'active') {
      await sendAlertToTargetUsers(alert);
    }

    res.json({
      success: true,
      message: 'Alert updated successfully',
      data: {
        alert
      }
    });
  } catch (error) {
    console.error('Update alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update alert',
      error: error.message
    });
  }
};

// Delete alert
const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;

    const alert = await Alert.findByIdAndDelete(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    res.json({
      success: true,
      message: 'Alert deleted successfully'
    });
  } catch (error) {
    console.error('Delete alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete alert',
      error: error.message
    });
  }
};

// Get active alerts
const getActiveAlerts = async (req, res) => {
  try {
    const { state, district, block, village } = req.query;

    let query = {
      status: 'active',
      validFrom: { $lte: new Date() },
      $or: [
        { validUntil: { $gte: new Date() } },
        { validUntil: { $exists: false } }
      ]
    };

    // Filter by location if provided
    if (state || district || block || village) {
      query['scope.locations'] = {};
      if (state) query['scope.locations.state'] = state;
      if (district) query['scope.locations.district'] = district;
      if (block) query['scope.locations.block'] = block;
      if (village) query['scope.locations.village'] = village;
    }

    const alerts = await Alert.find(query)
      .populate('createdBy', 'name email phone role')
      .sort({ priority: -1, createdAt: -1 })
      .limit(20);

    res.json({
      success: true,
      data: {
        alerts
      }
    });
  } catch (error) {
    console.error('Get active alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get active alerts',
      error: error.message
    });
  }
};

// Acknowledge alert
const acknowledgeAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { location } = req.body;

    const alert = await Alert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Add response
    await alert.addResponse(req.user._id, 'acknowledged', null, location);

    res.json({
      success: true,
      message: 'Alert acknowledged successfully'
    });
  } catch (error) {
    console.error('Acknowledge alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to acknowledge alert',
      error: error.message
    });
  }
};

// Respond to alert
const respondToAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, response, location } = req.body;

    const alert = await Alert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Add response
    await alert.addResponse(req.user._id, action, response, location);

    res.json({
      success: true,
      message: 'Response recorded successfully'
    });
  } catch (error) {
    console.error('Respond to alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond to alert',
      error: error.message
    });
  }
};

// Escalate alert
const escalateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, level, escalatedTo } = req.body;

    const alert = await Alert.findById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Escalate alert
    await alert.escalate(escalatedTo, reason, level);

    res.json({
      success: true,
      message: 'Alert escalated successfully'
    });
  } catch (error) {
    console.error('Escalate alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to escalate alert',
      error: error.message
    });
  }
};

// Get alert statistics
const getAlertStatistics = async (req, res) => {
  try {
    const { state, district, dateFrom, dateTo } = req.query;

    const matchQuery = {};
    
    if (state) {
      matchQuery['scope.locations.state'] = state;
    }
    if (district) {
      matchQuery['scope.locations.district'] = district;
    }
    if (dateFrom || dateTo) {
      matchQuery.createdAt = {};
      if (dateFrom) {
        matchQuery.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        matchQuery.createdAt.$lte = new Date(dateTo);
      }
    }

    const stats = await Alert.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalAlerts: { $sum: 1 },
          activeAlerts: {
            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
          },
          resolvedAlerts: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          criticalAlerts: {
            $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
          },
          highPriorityAlerts: {
            $sum: { $cond: [{ $eq: ['$priority', 'urgent'] }, 1, 0] }
          },
          avgResponseRate: { $avg: '$statistics.responseRate' }
        }
      }
    ]);

    // Type-wise statistics
    const typeStats = await Alert.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Severity-wise statistics
    const severityStats = await Alert.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$severity',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalAlerts: 0,
          activeAlerts: 0,
          resolvedAlerts: 0,
          criticalAlerts: 0,
          highPriorityAlerts: 0,
          avgResponseRate: 0
        },
        typeBreakdown: typeStats,
        severityBreakdown: severityStats
      }
    });
  } catch (error) {
    console.error('Get alert statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get alert statistics',
      error: error.message
    });
  }
};

// Send test alert
const sendTestAlert = async (req, res) => {
  try {
    const { message, channels = ['email'] } = req.body;

    // Create test alert
    const testAlert = await Alert.create({
      title: 'Test Alert',
      description: message || 'This is a test alert to verify the notification system.',
      type: 'system_maintenance',
      severity: 'low',
      priority: 'low',
      status: 'active',
      scope: {
        type: 'specific_location',
        locations: [req.user.location]
      },
      targetAudience: {
        roles: [req.user.role],
        specificUsers: [req.user._id]
      },
      content: {
        shortMessage: 'Test alert',
        detailedMessage: message || 'This is a test alert.',
        actionRequired: false
      },
      createdBy: req.user._id,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    });

    // Send to current user
    await sendAlertNotification(testAlert, [req.user], channels);

    res.json({
      success: true,
      message: 'Test alert sent successfully',
      data: {
        alertId: testAlert._id
      }
    });
  } catch (error) {
    console.error('Send test alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test alert',
      error: error.message
    });
  }
};

// Helper function to send alert to target users
const sendAlertToTargetUsers = async (alert) => {
  try {
    let targetUsers = [];

    // Get users based on target audience
    if (alert.targetAudience.roles.includes('all')) {
      targetUsers = await User.find({ isActive: true });
    } else {
      const query = {
        role: { $in: alert.targetAudience.roles },
        isActive: true
      };

      // Filter by location if specified
      if (alert.scope.type !== 'national') {
        const locationFilter = {};
        if (alert.scope.locations.length > 0) {
          const states = [...new Set(alert.scope.locations.map(loc => loc.state))];
          const districts = [...new Set(alert.scope.locations.map(loc => loc.district))];
          
          locationFilter.$or = [
            { 'location.state': { $in: states } },
            { 'location.district': { $in: districts } }
          ];
        }
        Object.assign(query, locationFilter);
      }

      targetUsers = await User.find(query);
    }

    // Add specific users if specified
    if (alert.targetAudience.specificUsers && alert.targetAudience.specificUsers.length > 0) {
      const specificUsers = await User.find({
        _id: { $in: alert.targetAudience.specificUsers },
        isActive: true
      });
      targetUsers = [...targetUsers, ...specificUsers];
    }

    // Remove duplicates
    const uniqueUsers = targetUsers.filter((user, index, self) => 
      index === self.findIndex(u => u._id.toString() === user._id.toString())
    );

    // Send notifications
    const channels = ['email', 'sms'];
    await sendAlertNotification(alert, uniqueUsers, channels);

    console.log(`Alert ${alert._id} sent to ${uniqueUsers.length} users`);
  } catch (error) {
    console.error('Send alert to target users error:', error);
  }
};

module.exports = {
  createAlert,
  getAllAlerts,
  getAlertById,
  updateAlert,
  deleteAlert,
  getActiveAlerts,
  acknowledgeAlert,
  respondToAlert,
  escalateAlert,
  getAlertStatistics,
  sendTestAlert
};
