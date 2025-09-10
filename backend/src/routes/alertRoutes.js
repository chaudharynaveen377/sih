const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  authenticateToken,
  authorizeRole,
  validatePermissions
} = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/alertController');

const router = express.Router();

// Validation middleware
const validateAlert = [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('type').isIn(['outbreak_risk', 'water_contamination', 'health_emergency', 'preventive_action', 'system_maintenance', 'public_health_announcement'])
    .withMessage('Invalid alert type'),
  body('severity').isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity'),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority'),
  body('scope.type').isIn(['national', 'state', 'district', 'block', 'village', 'specific_location'])
    .withMessage('Invalid scope type'),
  body('scope.locations').isArray().withMessage('Locations must be an array'),
  body('targetAudience.roles').isArray().withMessage('Target roles must be an array'),
  body('validFrom').isISO8601().withMessage('Valid from must be a valid date'),
  body('validUntil').optional().isISO8601().withMessage('Valid until must be a valid date')
];

const validateAlertUpdate = [
  body('title').optional().trim().isLength({ min: 5, max: 200 }).withMessage('Title must be 5-200 characters'),
  body('description').optional().trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters'),
  body('status').optional().isIn(['draft', 'active', 'acknowledged', 'resolved', 'cancelled'])
    .withMessage('Invalid status'),
  body('severity').optional().isIn(['low', 'medium', 'high', 'critical']).withMessage('Invalid severity'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
];

const validateAlertResponse = [
  body('action').isIn(['acknowledged', 'responded', 'escalated', 'resolved', 'ignored'])
    .withMessage('Invalid action'),
  body('response').optional().trim().isLength({ max: 500 }).withMessage('Response must be less than 500 characters')
];

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// All routes require authentication
router.use(authenticateToken);

// Create alert (Admin and Health Officers only)
router.post('/',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('create_alert'),
  validateAlert,
  handleValidationErrors,
  createAlert
);

// Get all alerts
router.get('/',
  validatePermissions('view_alerts'),
  getAllAlerts
);

// Get active alerts
router.get('/active',
  validatePermissions('view_alerts'),
  getActiveAlerts
);

// Get alert statistics
router.get('/statistics',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  getAlertStatistics
);

// Send test alert
router.post('/test',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('create_alert'),
  sendTestAlert
);

// Get specific alert
router.get('/:id',
  validatePermissions('view_alerts'),
  getAlertById
);

// Update alert
router.put('/:id',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('create_alert'),
  validateAlertUpdate,
  handleValidationErrors,
  updateAlert
);

// Acknowledge alert
router.post('/:id/acknowledge',
  validatePermissions('view_alerts'),
  acknowledgeAlert
);

// Respond to alert
router.post('/:id/respond',
  validatePermissions('view_alerts'),
  validateAlertResponse,
  handleValidationErrors,
  respondToAlert
);

// Escalate alert
router.post('/:id/escalate',
  authorizeRole('admin', 'health_officer', 'asha_worker'),
  validatePermissions('create_alert'),
  escalateAlert
);

// Delete alert (Admin only)
router.delete('/:id',
  authorizeRole('admin'),
  validatePermissions('create_alert'),
  deleteAlert
);

module.exports = router;
