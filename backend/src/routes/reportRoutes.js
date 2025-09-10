const express = require('express');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const {
  authenticateToken,
  authorizeRole,
  validatePermissions,
  authorizeLocation
} = require('../middleware/authMiddleware');
const {
  createHealthReport,
  getAllReports,
  getReportById,
  updateReport,
  deleteReport,
  getReportsByLocation,
  getReportsByUser,
  updateReportStatus,
  addInvestigationNotes,
  getOutbreakRiskReports,
  getReportStatistics,
  exportReports
} = require('../controllers/reportController');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/reports/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images, PDFs, and documents are allowed'));
    }
  }
});

// Validation middleware
const validateHealthReport = [
  body('patient.name').trim().isLength({ min: 2, max: 50 }).withMessage('Patient name must be 2-50 characters'),
  body('patient.age').isInt({ min: 0, max: 120 }).withMessage('Patient age must be between 0 and 120'),
  body('patient.gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.district').notEmpty().withMessage('District is required'),
  body('location.block').notEmpty().withMessage('Block is required'),
  body('location.village').notEmpty().withMessage('Village is required'),
  body('symptoms').isArray({ min: 1 }).withMessage('At least one symptom is required'),
  body('symptoms.*.name').notEmpty().withMessage('Symptom name is required'),
  body('symptoms.*.severity').isIn(['mild', 'moderate', 'severe']).withMessage('Invalid symptom severity'),
  body('waterSource.type').isIn(['tap', 'well', 'hand_pump', 'river', 'pond', 'tank', 'other'])
    .withMessage('Invalid water source type'),
  body('sanitation.hasToilet').isBoolean().withMessage('Has toilet must be boolean')
];

const validateReportUpdate = [
  body('status').optional().isIn(['reported', 'under_investigation', 'confirmed', 'resolved', 'false_alarm'])
    .withMessage('Invalid status'),
  body('severity').optional().isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity'),
  body('investigation.notes').optional().isLength({ max: 1000 }).withMessage('Investigation notes too long'),
  body('treatment.isTreated').optional().isBoolean().withMessage('Is treated must be boolean')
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

// Create health report
router.post('/',
  validatePermissions('create_report'),
  authorizeLocation,
  validateHealthReport,
  handleValidationErrors,
  upload.array('attachments', 5), // Allow up to 5 file attachments
  createHealthReport
);

// Get all reports (with filters)
router.get('/',
  validatePermissions('view_reports'),
  getAllReports
);

// Get reports by location
router.get('/location',
  validatePermissions('view_reports'),
  getReportsByLocation
);

// Get reports by current user (citizens should be able to access their own)
router.get('/my-reports',
  getReportsByUser
);

// Get outbreak risk reports
router.get('/outbreak-risk',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  getOutbreakRiskReports
);

// Get report statistics
router.get('/statistics',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  getReportStatistics
);

// Export reports
router.get('/export',
  authorizeRole('admin', 'health_officer'),
  validatePermissions('view_analytics'),
  exportReports
);

// Get specific report
router.get('/:id',
  validatePermissions('view_reports'),
  getReportById
);

// Update report
router.put('/:id',
  validatePermissions('view_reports'),
  validateReportUpdate,
  handleValidationErrors,
  updateReport
);

// Update report status (Health officers and ASHA workers)
router.patch('/:id/status',
  authorizeRole('admin', 'health_officer', 'asha_worker'),
  validatePermissions('investigate_reports'),
  updateReportStatus
);

// Add investigation notes
router.post('/:id/investigation',
  authorizeRole('admin', 'health_officer', 'asha_worker'),
  validatePermissions('investigate_reports'),
  addInvestigationNotes
);

// Delete report (Admin only)
router.delete('/:id',
  authorizeRole('admin'),
  validatePermissions('manage_users'),
  deleteReport
);

module.exports = router;
