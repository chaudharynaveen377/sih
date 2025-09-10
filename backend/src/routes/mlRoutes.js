const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  authenticateToken,
  authorizeRole,
  validatePermissions
} = require('../middleware/authMiddleware');
const {
  predictOutbreakRisk,
  analyzeWaterQuality,
  generateInsights,
  getMLStatistics,
  trainModel,
  getModelStatus
} = require('../controllers/mlController');

const router = express.Router();

// Validation middleware
const validateOutbreakPrediction = [
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.district').notEmpty().withMessage('District is required'),
  body('symptoms').isArray({ min: 1 }).withMessage('At least one symptom is required'),
  body('suspectedDiseases').isArray().withMessage('Suspected diseases must be an array'),
  body('waterQualityData').optional().isObject().withMessage('Water quality data must be an object'),
  body('environmentalFactors').optional().isObject().withMessage('Environmental factors must be an object')
];

const validateWaterQualityAnalysis = [
  body('testResults').isObject().withMessage('Test results are required'),
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.district').notEmpty().withMessage('District is required'),
  body('waterSource.type').notEmpty().withMessage('Water source type is required')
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

// Predict outbreak risk
router.post('/predict-outbreak',
  validatePermissions('view_analytics'),
  validateOutbreakPrediction,
  handleValidationErrors,
  predictOutbreakRisk
);

// Analyze water quality
router.post('/analyze-water-quality',
  validatePermissions('water_quality_test'),
  validateWaterQualityAnalysis,
  handleValidationErrors,
  analyzeWaterQuality
);

// Generate insights
router.post('/generate-insights',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  generateInsights
);

// Get ML statistics
router.get('/statistics',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  getMLStatistics
);

// Train model (Admin only)
router.post('/train-model',
  authorizeRole('admin'),
  validatePermissions('manage_users'),
  trainModel
);

// Get model status
router.get('/model-status',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  getModelStatus
);

module.exports = router;
