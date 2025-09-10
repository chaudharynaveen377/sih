const express = require('express');
const { body, validationResult } = require('express-validator');
const {
  authenticateToken,
  authorizeRole,
  validatePermissions
} = require('../middleware/authMiddleware');
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  verifyUser,
  resendVerification
} = require('../controllers/userController');

const router = express.Router();

// Validation middleware
const validateRegistration = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'])
    .withMessage('Invalid role'),
  body('location.state').notEmpty().withMessage('State is required'),
  body('location.district').notEmpty().withMessage('District is required'),
  body('location.block').notEmpty().withMessage('Block is required'),
  body('location.village').notEmpty().withMessage('Village is required')
];

const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

const validatePasswordChange = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
];

const validateProfileUpdate = [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('phone').optional().matches(/^[6-9]\d{9}$/).withMessage('Valid 10-digit phone number is required'),
  body('location.state').optional().notEmpty().withMessage('State cannot be empty'),
  body('location.district').optional().notEmpty().withMessage('District cannot be empty'),
  body('location.block').optional().notEmpty().withMessage('Block cannot be empty'),
  body('location.village').optional().notEmpty().withMessage('Village cannot be empty')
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

// Public routes
router.post('/register', validateRegistration, handleValidationErrors, registerUser);
router.post('/login', validateLogin, handleValidationErrors, loginUser);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify/:token', verifyUser);
router.post('/resend-verification', resendVerification);

// Protected routes
router.use(authenticateToken); // All routes below require authentication

// User profile routes
router.get('/profile', getProfile);
router.put('/profile', validateProfileUpdate, handleValidationErrors, updateProfile);
router.put('/change-password', validatePasswordChange, handleValidationErrors, changePassword);

// Admin and health officer routes
router.get('/users', 
  authorizeRole('admin', 'health_officer'),
  validatePermissions('manage_users'),
  getAllUsers
);

router.get('/users/:id', 
  authorizeRole('admin', 'health_officer'),
  validatePermissions('manage_users'),
  getUserById
);

router.put('/users/:id', 
  authorizeRole('admin', 'health_officer'),
  validatePermissions('manage_users'),
  updateUser
);

router.delete('/users/:id', 
  authorizeRole('admin'),
  validatePermissions('manage_users'),
  deleteUser
);

module.exports = router;
