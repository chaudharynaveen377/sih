const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get user from database
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error'
    });
  }
};

// Check if user has required role
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// Check if user can access specific location
const authorizeLocation = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  // Admin and health officers can access all locations
  if (['admin', 'health_officer'].includes(req.user.role)) {
    return next();
  }

  // For other roles, check if they have access to the requested location
  const requestedLocation = req.body.location || req.query.location;
  
  if (!requestedLocation) {
    return next();
  }

  // ASHA workers and community volunteers can only access their assigned areas
  if (['asha_worker', 'community_volunteer'].includes(req.user.role)) {
    const hasAccess = req.user.assignedAreas.some(area => 
      area.state === requestedLocation.state &&
      area.district === requestedLocation.district &&
      area.block === requestedLocation.block &&
      (area.village === requestedLocation.village || !area.village)
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Access denied for this location'
      });
    }
  }

  next();
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimit = (req, res, next) => {
  // This would integrate with express-rate-limit
  // For now, just pass through
  next();
};

// Check if user can modify resource
const canModifyResource = (resourceType) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const resourceId = req.params.id;
    const userId = req.user._id;

    // Admin can modify anything
    if (req.user.role === 'admin') {
      return next();
    }

    // Health officers can modify most resources
    if (req.user.role === 'health_officer') {
      return next();
    }

    // For other roles, check ownership
    if (resourceType === 'report') {
      // Users can only modify their own reports
      if (req.user.role === 'citizen' && req.body.reporter !== userId.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Can only modify your own reports'
        });
      }
    }

    next();
  };
};

// Validate user permissions for specific actions
const validatePermissions = (action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const userRole = req.user.role;
    const permissions = {
      'view_dashboard': ['admin', 'health_officer', 'asha_worker'],
      'create_report': ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'],
      'view_reports': ['admin', 'health_officer', 'asha_worker', 'community_volunteer'],
      'create_alert': ['admin', 'health_officer'],
      'view_alerts': ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'],
      'manage_users': ['admin'],
      'view_analytics': ['admin', 'health_officer'],
      'water_quality_test': ['admin', 'health_officer', 'asha_worker'],
      'investigate_reports': ['admin', 'health_officer', 'asha_worker']
    };

    if (!permissions[action] || !permissions[action].includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions for action: ${action}`
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRole,
  authorizeLocation,
  optionalAuth,
  sensitiveOperationLimit,
  canModifyResource,
  validatePermissions
};
