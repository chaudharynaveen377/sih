const HealthReport = require('../models/HealthReport');
const User = require('../models/User');
const Alert = require('../models/Alert');
const { sendAlertNotification } = require('../utils/sendNotification');

// Create health report
const createHealthReport = async (req, res) => {
  try {
    const reportData = req.body;
    const files = req.files || [];

    // Set reporter
    reportData.reporter = req.user._id;

    // Handle file attachments
    if (files.length > 0) {
      reportData.attachments = files.map(file => ({
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: `/uploads/reports/${file.filename}`
      }));
    }

    // Create report
    const report = await HealthReport.create(reportData);

    // Populate reporter details
    await report.populate('reporter', 'name email phone role');

    // Check for outbreak risk and create alert if needed
    if (report.outbreakRisk.score > 70) {
      await createOutbreakAlert(report);
    }

    // Emit real-time update
    const io = req.app.get('io');
    if (io) {
      const roomName = `${report.location.state}-${report.location.district}-${report.location.block}`;
      io.to(roomName).emit('new-report', {
        reportId: report._id,
        location: report.location,
        severity: report.severity,
        suspectedDiseases: report.suspectedDiseases,
        outbreakRisk: report.outbreakRisk.score
      });
    }

    res.status(201).json({
      success: true,
      message: 'Health report created successfully',
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create health report',
      error: error.message
    });
  }
};

// Get all reports with filters
const getAllReports = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      severity,
      state,
      district,
      block,
      village,
      suspectedDiseases,
      dateFrom,
      dateTo,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by severity
    if (severity) {
      query.severity = severity;
    }

    // Filter by location
    if (state) {
      query['location.state'] = state;
    }
    if (district) {
      query['location.district'] = district;
    }
    if (block) {
      query['location.block'] = block;
    }
    if (village) {
      query['location.village'] = village;
    }

    // Filter by suspected diseases
    if (suspectedDiseases) {
      const diseases = suspectedDiseases.split(',');
      query.suspectedDiseases = { $in: diseases };
    }

    // Filter by date range
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) {
        query.createdAt.$gte = new Date(dateFrom);
      }
      if (dateTo) {
        query.createdAt.$lte = new Date(dateTo);
      }
    }

    // Role-based filtering
    if (req.user.role === 'asha_worker' || req.user.role === 'community_volunteer') {
      // Filter by assigned areas
      const assignedStates = req.user.assignedAreas.map(area => area.state);
      const assignedDistricts = req.user.assignedAreas.map(area => area.district);
      
      query.$or = [
        { 'location.state': { $in: assignedStates } },
        { 'location.district': { $in: assignedDistricts } }
      ];
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const reports = await HealthReport.find(query)
      .populate('reporter', 'name email phone role')
      .populate('investigation.investigator', 'name email phone role')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await HealthReport.countDocuments(query);

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalReports: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get reports',
      error: error.message
    });
  }
};

// Get report by ID
const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await HealthReport.findById(id)
      .populate('reporter', 'name email phone role location')
      .populate('investigation.investigator', 'name email phone role');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check access permissions
    if (req.user.role === 'citizen' && report.reporter._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Get report by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get report',
      error: error.message
    });
  }
};

// Update report
const updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check permissions
    if (req.user.role === 'citizen') {
      // Citizens can only update their own reports
      const report = await HealthReport.findById(id);
      if (report.reporter.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Can only update your own reports'
        });
      }
    }

    const report = await HealthReport.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('reporter', 'name email phone role');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      message: 'Report updated successfully',
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update report',
      error: error.message
    });
  }
};

// Delete report
const deleteReport = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await HealthReport.findByIdAndDelete(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    res.json({
      success: true,
      message: 'Report deleted successfully'
    });
  } catch (error) {
    console.error('Delete report error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete report',
      error: error.message
    });
  }
};

// Get reports by location
const getReportsByLocation = async (req, res) => {
  try {
    const { state, district, block, village } = req.query;

    if (!state || !district) {
      return res.status(400).json({
        success: false,
        message: 'State and district are required'
      });
    }

    const query = {
      'location.state': state,
      'location.district': district
    };

    if (block) {
      query['location.block'] = block;
    }
    if (village) {
      query['location.village'] = village;
    }

    const reports = await HealthReport.find(query)
      .populate('reporter', 'name email phone role')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      data: {
        reports
      }
    });
  } catch (error) {
    console.error('Get reports by location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get reports by location',
      error: error.message
    });
  }
};

// Get reports by current user
const getReportsByUser = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const reports = await HealthReport.find({ reporter: req.user._id })
      .populate('investigation.investigator', 'name email phone role')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await HealthReport.countDocuments({ reporter: req.user._id });

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalReports: total,
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get reports by user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user reports',
      error: error.message
    });
  }
};

// Update report status
const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const report = await HealthReport.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.status = status;
    if (notes) {
      report.investigation.notes = notes;
      report.investigation.investigator = req.user._id;
      report.investigation.investigationDate = new Date();
    }

    await report.save();

    res.json({
      success: true,
      message: 'Report status updated successfully',
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Update report status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update report status',
      error: error.message
    });
  }
};

// Add investigation notes
const addInvestigationNotes = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, findings, recommendations } = req.body;

    const report = await HealthReport.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    report.investigation.notes = notes;
    report.investigation.findings = findings;
    report.investigation.recommendations = recommendations;
    report.investigation.investigator = req.user._id;
    report.investigation.investigationDate = new Date();

    await report.save();

    res.json({
      success: true,
      message: 'Investigation notes added successfully',
      data: {
        report
      }
    });
  } catch (error) {
    console.error('Add investigation notes error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add investigation notes',
      error: error.message
    });
  }
};

// Get outbreak risk reports
const getOutbreakRiskReports = async (req, res) => {
  try {
    const { minRiskScore = 50, limit = 20 } = req.query;

    const reports = await HealthReport.find({
      'outbreakRisk.score': { $gte: minRiskScore }
    })
      .populate('reporter', 'name email phone role')
      .sort({ 'outbreakRisk.score': -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: {
        reports
      }
    });
  } catch (error) {
    console.error('Get outbreak risk reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get outbreak risk reports',
      error: error.message
    });
  }
};

// Get report statistics
const getReportStatistics = async (req, res) => {
  try {
    const { state, district, dateFrom, dateTo } = req.query;

    const matchQuery = {};
    
    if (state) {
      matchQuery['location.state'] = state;
    }
    if (district) {
      matchQuery['location.district'] = district;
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

    const stats = await HealthReport.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          confirmedCases: {
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          underInvestigation: {
            $sum: { $cond: [{ $eq: ['$status', 'under_investigation'] }, 1, 0] }
          },
          resolvedCases: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] }
          },
          highSeverity: {
            $sum: { $cond: [{ $eq: ['$severity', 'high'] }, 1, 0] }
          },
          criticalSeverity: {
            $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] }
          },
          avgOutbreakRisk: { $avg: '$outbreakRisk.score' }
        }
      }
    ]);

    // Disease-wise statistics
    const diseaseStats = await HealthReport.aggregate([
      { $match: matchQuery },
      { $unwind: '$suspectedDiseases' },
      {
        $group: {
          _id: '$suspectedDiseases',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Location-wise statistics
    const locationStats = await HealthReport.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            state: '$location.state',
            district: '$location.district'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalReports: 0,
          confirmedCases: 0,
          underInvestigation: 0,
          resolvedCases: 0,
          highSeverity: 0,
          criticalSeverity: 0,
          avgOutbreakRisk: 0
        },
        diseaseBreakdown: diseaseStats,
        locationBreakdown: locationStats
      }
    });
  } catch (error) {
    console.error('Get report statistics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get report statistics',
      error: error.message
    });
  }
};

// Export reports
const exportReports = async (req, res) => {
  try {
    const { format = 'json', ...filters } = req.query;

    // Build query from filters (similar to getAllReports)
    const query = {};
    if (filters.status) query.status = filters.status;
    if (filters.severity) query.severity = filters.severity;
    if (filters.state) query['location.state'] = filters.state;
    if (filters.district) query['location.district'] = filters.district;

    const reports = await HealthReport.find(query)
      .populate('reporter', 'name email phone role')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(reports);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=health_reports.csv');
      return res.send(csv);
    }

    // Default JSON format
    res.json({
      success: true,
      data: {
        reports,
        exportedAt: new Date().toISOString(),
        totalCount: reports.length
      }
    });
  } catch (error) {
    console.error('Export reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to export reports',
      error: error.message
    });
  }
};

// Helper function to create outbreak alert
const createOutbreakAlert = async (report) => {
  try {
    const alert = await Alert.create({
      title: `High Outbreak Risk Detected - ${report.location.village}`,
      description: `A health report with high outbreak risk score (${report.outbreakRisk.score}) has been reported in ${report.location.village}, ${report.location.block}, ${report.location.district}.`,
      type: 'outbreak_risk',
      severity: 'high',
      priority: 'urgent',
      status: 'active',
      scope: {
        type: 'village',
        locations: [report.location]
      },
      targetAudience: {
        roles: ['admin', 'health_officer', 'asha_worker'],
        language: 'en'
      },
      content: {
        shortMessage: `High outbreak risk in ${report.location.village}`,
        detailedMessage: `Outbreak risk score: ${report.outbreakRisk.score}. Suspected diseases: ${report.suspectedDiseases.join(', ')}.`,
        actionRequired: true,
        actions: [{
          title: 'Investigate immediately',
          description: 'Send health team to investigate the area',
          priority: 'urgent'
        }]
      },
      relatedReports: [report._id],
      isMLGenerated: true,
      mlConfidence: report.outbreakRisk.score,
      mlModel: 'outbreak_prediction_v1',
      mlFactors: report.outbreakRisk.factors,
      createdBy: report.reporter,
      validFrom: new Date(),
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    });

    // Send notifications to health officials
    const healthOfficers = await User.find({
      role: { $in: ['admin', 'health_officer', 'asha_worker'] },
      isActive: true
    });

    await sendAlertNotification(alert, healthOfficers, ['email', 'sms']);

    console.log('Outbreak alert created:', alert._id);
  } catch (error) {
    console.error('Create outbreak alert error:', error);
  }
};

// Helper function to convert reports to CSV
const convertToCSV = (reports) => {
  const headers = [
    'ID', 'Reporter', 'Patient Name', 'Age', 'Gender', 'State', 'District', 'Block', 'Village',
    'Symptoms', 'Suspected Diseases', 'Severity', 'Status', 'Outbreak Risk Score', 'Created At'
  ];

  const rows = reports.map(report => [
    report._id,
    report.reporter?.name || 'N/A',
    report.patient.name,
    report.patient.age,
    report.patient.gender,
    report.location.state,
    report.location.district,
    report.location.block,
    report.location.village,
    report.symptoms.map(s => s.name).join('; '),
    report.suspectedDiseases.join('; '),
    report.severity,
    report.status,
    report.outbreakRisk.score,
    report.createdAt.toISOString()
  ]);

  return [headers, ...rows].map(row => 
    row.map(field => `"${field}"`).join(',')
  ).join('\n');
};

module.exports = {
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
};
