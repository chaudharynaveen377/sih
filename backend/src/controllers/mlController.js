const axios = require('axios');
const HealthReport = require('../models/HealthReport');
const WaterQuality = require('../models/WaterQuality');
const Alert = require('../models/Alert');

// ML API configuration
const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8000';
const ML_API_KEY = process.env.ML_API_KEY || 'default_key';

// Predict outbreak risk
const predictOutbreakRisk = async (req, res) => {
  try {
    const {
      location,
      symptoms,
      suspectedDiseases,
      waterQualityData,
      environmentalFactors,
      historicalData = true
    } = req.body;

    // Prepare data for ML API
    const mlPayload = {
      location: {
        state: location.state,
        district: location.district,
        block: location.block,
        village: location.village
      },
      symptoms: symptoms,
      suspected_diseases: suspectedDiseases,
      water_quality: waterQualityData,
      environmental_factors: environmentalFactors,
      historical_data: historicalData,
      timestamp: new Date().toISOString()
    };

    // Get historical data if requested
    if (historicalData) {
      const historicalReports = await getHistoricalData(location);
      mlPayload.historical_reports = historicalReports;
    }

    // Call ML API
    const mlResponse = await axios.post(`${ML_API_URL}/predict-outbreak`, mlPayload, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 seconds timeout
    });

    const prediction = mlResponse.data;

    res.json({
      success: true,
      data: {
        prediction: {
          riskScore: prediction.risk_score,
          riskLevel: prediction.risk_level,
          confidence: prediction.confidence,
          factors: prediction.factors,
          recommendations: prediction.recommendations,
          predictedDiseases: prediction.predicted_diseases,
          timeline: prediction.timeline
        },
        metadata: {
          modelVersion: prediction.model_version,
          predictionTime: prediction.prediction_time,
          dataPoints: prediction.data_points_used
        }
      }
    });
  } catch (error) {
    console.error('Predict outbreak risk error:', error);
    
    // Fallback to rule-based prediction if ML API fails
    const fallbackPrediction = await getFallbackOutbreakPrediction(req.body);
    
    res.json({
      success: true,
      data: {
        prediction: fallbackPrediction,
        metadata: {
          modelVersion: 'fallback_v1',
          predictionTime: new Date().toISOString(),
          dataPoints: 0,
          note: 'Using fallback prediction due to ML API unavailability'
        }
      }
    });
  }
};

// Analyze water quality
const analyzeWaterQuality = async (req, res) => {
  try {
    const {
      testResults,
      location,
      waterSource,
      environmentalFactors
    } = req.body;

    // Prepare data for ML API
    const mlPayload = {
      test_results: testResults,
      location: location,
      water_source: waterSource,
      environmental_factors: environmentalFactors,
      timestamp: new Date().toISOString()
    };

    // Call ML API
    const mlResponse = await axios.post(`${ML_API_URL}/analyze-water-quality`, mlPayload, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const analysis = mlResponse.data;

    res.json({
      success: true,
      data: {
        analysis: {
          contaminationRisk: analysis.contamination_risk,
          riskLevel: analysis.risk_level,
          contaminationSources: analysis.contamination_sources,
          healthImpact: analysis.health_impact,
          recommendations: analysis.recommendations,
          urgency: analysis.urgency,
          affectedPopulation: analysis.affected_population
        },
        metadata: {
          modelVersion: analysis.model_version,
          analysisTime: analysis.analysis_time,
          parametersAnalyzed: analysis.parameters_analyzed
        }
      }
    });
  } catch (error) {
    console.error('Analyze water quality error:', error);
    
    // Fallback to rule-based analysis
    const fallbackAnalysis = await getFallbackWaterQualityAnalysis(req.body);
    
    res.json({
      success: true,
      data: {
        analysis: fallbackAnalysis,
        metadata: {
          modelVersion: 'fallback_v1',
          analysisTime: new Date().toISOString(),
          parametersAnalyzed: Object.keys(req.body.testResults).length,
          note: 'Using fallback analysis due to ML API unavailability'
        }
      }
    });
  }
};

// Generate insights
const generateInsights = async (req, res) => {
  try {
    const {
      location,
      timeRange = '30d',
      includeWaterQuality = true,
      includeHealthReports = true
    } = req.body;

    // Prepare data for ML API
    const mlPayload = {
      location: location,
      time_range: timeRange,
      include_water_quality: includeWaterQuality,
      include_health_reports: includeHealthReports,
      timestamp: new Date().toISOString()
    };

    // Get relevant data
    const data = await getInsightsData(location, timeRange, includeWaterQuality, includeHealthReports);
    mlPayload.data = data;

    // Call ML API
    const mlResponse = await axios.post(`${ML_API_URL}/generate-insights`, mlPayload, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60 seconds timeout
    });

    const insights = mlResponse.data;

    res.json({
      success: true,
      data: {
        insights: {
          trends: insights.trends,
          patterns: insights.patterns,
          correlations: insights.correlations,
          predictions: insights.predictions,
          recommendations: insights.recommendations,
          riskFactors: insights.risk_factors,
          hotspots: insights.hotspots
        },
        metadata: {
          modelVersion: insights.model_version,
          generationTime: insights.generation_time,
          dataRange: insights.data_range,
          confidence: insights.confidence
        }
      }
    });
  } catch (error) {
    console.error('Generate insights error:', error);
    
    // Fallback to basic insights
    const fallbackInsights = await getFallbackInsights(req.body);
    
    res.json({
      success: true,
      data: {
        insights: fallbackInsights,
        metadata: {
          modelVersion: 'fallback_v1',
          generationTime: new Date().toISOString(),
          note: 'Using fallback insights due to ML API unavailability'
        }
      }
    });
  }
};

// Get ML statistics
const getMLStatistics = async (req, res) => {
  try {
    const { timeRange = '30d' } = req.query;

    // Get statistics from ML API
    const mlResponse = await axios.get(`${ML_API_URL}/statistics?timeRange=${timeRange}`, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`
      },
      timeout: 30000
    });

    const stats = mlResponse.data;

    res.json({
      success: true,
      data: {
        statistics: stats
      }
    });
  } catch (error) {
    console.error('Get ML statistics error:', error);
    
    // Fallback to basic statistics
    const fallbackStats = await getFallbackMLStatistics(timeRange);
    
    res.json({
      success: true,
      data: {
        statistics: fallbackStats
      }
    });
  }
};

// Train model
const trainModel = async (req, res) => {
  try {
    const { modelType, parameters } = req.body;

    const mlPayload = {
      model_type: modelType || 'outbreak_prediction',
      parameters: parameters || {},
      timestamp: new Date().toISOString()
    };

    // Call ML API
    const mlResponse = await axios.post(`${ML_API_URL}/train-model`, mlPayload, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 300000 // 5 minutes timeout
    });

    const trainingResult = mlResponse.data;

    res.json({
      success: true,
      message: 'Model training initiated',
      data: {
        training: trainingResult
      }
    });
  } catch (error) {
    console.error('Train model error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate model training',
      error: error.message
    });
  }
};

// Get model status
const getModelStatus = async (req, res) => {
  try {
    const mlResponse = await axios.get(`${ML_API_URL}/model-status`, {
      headers: {
        'Authorization': `Bearer ${ML_API_KEY}`
      },
      timeout: 30000
    });

    const status = mlResponse.data;

    res.json({
      success: true,
      data: {
        status: status
      }
    });
  } catch (error) {
    console.error('Get model status error:', error);
    
    // Fallback status
    res.json({
      success: true,
      data: {
        status: {
          models: {
            outbreak_prediction: {
              status: 'fallback',
              version: 'fallback_v1',
              accuracy: 'N/A',
              last_trained: 'N/A'
            },
            water_quality_analysis: {
              status: 'fallback',
              version: 'fallback_v1',
              accuracy: 'N/A',
              last_trained: 'N/A'
            }
          },
          api_status: 'unavailable',
          note: 'ML API is not available, using fallback methods'
        }
      }
    });
  }
};

// Helper functions

// Get historical data for ML prediction
const getHistoricalData = async (location) => {
  try {
    const query = {
      'location.state': location.state,
      'location.district': location.district
    };

    if (location.block) {
      query['location.block'] = location.block;
    }

    const reports = await HealthReport.find(query)
      .select('symptoms suspectedDiseases severity createdAt outbreakRisk')
      .sort({ createdAt: -1 })
      .limit(100);

    return reports.map(report => ({
      symptoms: report.symptoms,
      suspected_diseases: report.suspectedDiseases,
      severity: report.severity,
      outbreak_risk: report.outbreakRisk.score,
      date: report.createdAt
    }));
  } catch (error) {
    console.error('Get historical data error:', error);
    return [];
  }
};

// Get insights data
const getInsightsData = async (location, timeRange, includeWaterQuality, includeHealthReports) => {
  try {
    const data = {};

    // Calculate date range
    const days = parseInt(timeRange.replace('d', ''));
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const query = {
      createdAt: { $gte: startDate }
    };

    if (location) {
      if (location.state) query['location.state'] = location.state;
      if (location.district) query['location.district'] = location.district;
      if (location.block) query['location.block'] = location.block;
    }

    if (includeHealthReports) {
      data.health_reports = await HealthReport.find(query)
        .select('symptoms suspectedDiseases severity outbreakRisk location createdAt')
        .limit(1000);
    }

    if (includeWaterQuality) {
      data.water_quality = await WaterQuality.find(query)
        .select('testResults overallStatus riskLevel location testDate')
        .limit(1000);
    }

    return data;
  } catch (error) {
    console.error('Get insights data error:', error);
    return {};
  }
};

// Fallback prediction methods

const getFallbackOutbreakPrediction = async (data) => {
  let riskScore = 0;
  const factors = [];

  // Symptom-based scoring
  const severeSymptoms = data.symptoms.filter(s => s.severity === 'severe').length;
  const moderateSymptoms = data.symptoms.filter(s => s.severity === 'moderate').length;
  
  riskScore += severeSymptoms * 20;
  riskScore += moderateSymptoms * 10;
  
  if (severeSymptoms > 0) factors.push(`${severeSymptoms} severe symptoms detected`);

  // Disease-based scoring
  const highRiskDiseases = ['cholera', 'typhoid', 'hepatitis_a'];
  const mediumRiskDiseases = ['diarrhea', 'dysentery'];
  
  data.suspectedDiseases.forEach(disease => {
    if (highRiskDiseases.includes(disease)) {
      riskScore += 30;
      factors.push(`High-risk disease: ${disease}`);
    } else if (mediumRiskDiseases.includes(disease)) {
      riskScore += 15;
      factors.push(`Medium-risk disease: ${disease}`);
    }
  });

  // Water quality scoring
  if (data.waterQualityData && data.waterQualityData.isContaminated) {
    riskScore += 25;
    factors.push('Contaminated water source detected');
  }

  // Environmental factors
  if (data.environmentalFactors) {
    if (data.environmentalFactors.season === 'monsoon') {
      riskScore += 10;
      factors.push('Monsoon season increases risk');
    }
    if (data.environmentalFactors.temperature > 30) {
      riskScore += 5;
      factors.push('High temperature increases bacterial growth');
    }
  }

  const riskLevel = riskScore >= 70 ? 'high' : riskScore >= 40 ? 'medium' : 'low';

  return {
    riskScore: Math.min(riskScore, 100),
    riskLevel: riskLevel,
    confidence: 0.6,
    factors: factors,
    recommendations: getFallbackRecommendations(riskLevel, factors),
    predictedDiseases: data.suspectedDiseases,
    timeline: riskLevel === 'high' ? '1-3 days' : riskLevel === 'medium' ? '3-7 days' : '1-2 weeks'
  };
};

const getFallbackWaterQualityAnalysis = async (data) => {
  const results = data.testResults;
  let contaminationRisk = 0;
  const contaminationSources = [];
  const recommendations = [];

  // Check critical parameters
  if (results.fecalColiform && results.fecalColiform.value > 0) {
    contaminationRisk += 40;
    contaminationSources.push('Fecal contamination detected');
    recommendations.push('Immediate water treatment required');
  }

  if (results.eColi && results.eColi.value > 0) {
    contaminationRisk += 30;
    contaminationSources.push('E. coli contamination detected');
    recommendations.push('Boil water before consumption');
  }

  if (results.arsenic && results.arsenic.value > 0.01) {
    contaminationRisk += 25;
    contaminationSources.push('Arsenic contamination detected');
    recommendations.push('Install arsenic removal system');
  }

  if (results.nitrate && results.nitrate.value > 45) {
    contaminationRisk += 20;
    contaminationSources.push('High nitrate levels detected');
    recommendations.push('Check for agricultural runoff');
  }

  const riskLevel = contaminationRisk >= 70 ? 'high' : contaminationRisk >= 40 ? 'medium' : 'low';

  return {
    contaminationRisk: Math.min(contaminationRisk, 100),
    riskLevel: riskLevel,
    contaminationSources: contaminationSources,
    healthImpact: getHealthImpact(contaminationRisk),
    recommendations: recommendations,
    urgency: contaminationRisk >= 70 ? 'immediate' : contaminationRisk >= 40 ? 'urgent' : 'moderate',
    affectedPopulation: 'Unknown'
  };
};

const getFallbackInsights = async (data) => {
  return {
    trends: ['Increasing health reports in the area', 'Water quality concerns detected'],
    patterns: ['Reports peak during monsoon season', 'Higher risk in rural areas'],
    correlations: ['Water contamination correlates with health reports'],
    predictions: ['Risk likely to increase in next 7 days'],
    recommendations: ['Increase water testing frequency', 'Deploy health teams to high-risk areas'],
    riskFactors: ['Poor water quality', 'Inadequate sanitation'],
    hotspots: ['Rural areas with poor water infrastructure']
  };
};

const getFallbackMLStatistics = async (timeRange) => {
  return {
    total_predictions: 0,
    accuracy: 'N/A',
    models_trained: 0,
    api_uptime: 'N/A',
    last_training: 'N/A'
  };
};

const getFallbackRecommendations = (riskLevel, factors) => {
  const recommendations = [];
  
  if (riskLevel === 'high') {
    recommendations.push('Immediate investigation required');
    recommendations.push('Alert health officials');
    recommendations.push('Consider emergency response measures');
  } else if (riskLevel === 'medium') {
    recommendations.push('Monitor situation closely');
    recommendations.push('Increase surveillance');
    recommendations.push('Prepare response plan');
  } else {
    recommendations.push('Continue routine monitoring');
    recommendations.push('Maintain preventive measures');
  }
  
  return recommendations;
};

const getHealthImpact = (contaminationRisk) => {
  if (contaminationRisk >= 70) {
    return 'High risk of waterborne diseases, immediate action required';
  } else if (contaminationRisk >= 40) {
    return 'Moderate risk, vulnerable populations should avoid consumption';
  } else {
    return 'Low risk, safe for consumption with basic treatment';
  }
};

module.exports = {
  predictOutbreakRisk,
  analyzeWaterQuality,
  generateInsights,
  getMLStatistics,
  trainModel,
  getModelStatus
};
