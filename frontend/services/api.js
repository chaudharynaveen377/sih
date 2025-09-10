import axios from 'axios'

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    Expires: '0',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Force fresh responses; avoid 304s from browser/proxy caches
    config.headers['Cache-Control'] = 'no-cache, no-store, max-age=0'
    config.headers['Pragma'] = 'no-cache'
    config.headers['Expires'] = '0'
    // Remove conditional headers that can cause 304
    if (config.headers['If-None-Match']) delete config.headers['If-None-Match']
    if (config.headers['If-Modified-Since']) delete config.headers['If-Modified-Since']

    // Cache-busting query for GET requests
    if ((config.method || 'get').toLowerCase() === 'get') {
      const ts = Date.now()
      if (!config.params) config.params = {}
      // Do not overwrite existing t if provided explicitly
      if (typeof config.params.t === 'undefined') config.params.t = ts
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        window.location.href = '/login'
      }
    } else if (error.response?.status === 403) {
      // Forbidden - show error message
      console.error('Access denied:', error.response.data.message)
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('Server error:', error.response.data.message)
    }
    
    return Promise.reject(error)
  }
)

// API endpoints
export const endpoints = {
  // Auth
  login: '/users/login',
  register: '/users/register',
  profile: '/users/profile',
  changePassword: '/users/change-password',
  forgotPassword: '/users/forgot-password',
  resetPassword: '/users/reset-password',
  verifyEmail: '/users/verify',
  resendVerification: '/users/resend-verification',
  
  // Users
  users: '/users',
  userById: (id) => `/users/${id}`,
  
  // Health Reports
  reports: '/reports',
  reportById: (id) => `/reports/${id}`,
  reportsByLocation: '/reports/location',
  myReports: '/reports/my-reports',
  outbreakRiskReports: '/reports/outbreak-risk',
  reportStatistics: '/reports/statistics',
  exportReports: '/reports/export',
  updateReportStatus: (id) => `/reports/${id}/status`,
  addInvestigationNotes: (id) => `/reports/${id}/investigation`,
  
  // Alerts
  alerts: '/alerts',
  alertById: (id) => `/alerts/${id}`,
  activeAlerts: '/alerts/active',
  alertStatistics: '/alerts/statistics',
  testAlert: '/alerts/test',
  acknowledgeAlert: (id) => `/alerts/${id}/acknowledge`,
  respondToAlert: (id) => `/alerts/${id}/respond`,
  escalateAlert: (id) => `/alerts/${id}/escalate`,
  
  // Water Quality
  waterQuality: '/water-quality',
  waterQualityById: (id) => `/water-quality/${id}`,
  waterQualityByLocation: '/water-quality/location',
  waterQualityStatistics: '/water-quality/statistics',
  exportWaterQuality: '/water-quality/export',
  
  // ML/AI
  predictOutbreak: '/ml/predict-outbreak',
  analyzeWaterQuality: '/ml/analyze-water-quality',
  generateInsights: '/ml/generate-insights',
  mlStatistics: '/ml/statistics',
  trainModel: '/ml/train-model',
  modelStatus: '/ml/model-status',
  
  // Health Check
  health: '/health'
}

// Generic API methods
export const apiMethods = {
  // GET request
  get: async (url, config = {}) => {
    try {
      const response = await api.get(url, config)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // POST request
  post: async (url, data = {}, config = {}) => {
    try {
      const response = await api.post(url, data, config)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // PUT request
  put: async (url, data = {}, config = {}) => {
    try {
      const response = await api.put(url, data, config)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // PATCH request
  patch: async (url, data = {}, config = {}) => {
    try {
      const response = await api.patch(url, data, config)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // DELETE request
  delete: async (url, config = {}) => {
    try {
      const response = await api.delete(url, config)
      return response.data
    } catch (error) {
      throw error
    }
  },

  // Upload file
  upload: async (url, formData, config = {}) => {
    try {
      const response = await api.post(url, formData, {
        ...config,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...config.headers
        }
      })
      return response.data
    } catch (error) {
      throw error
    }
  }
}

// Specific API functions
export const authAPI = {
  login: (credentials) => apiMethods.post(endpoints.login, credentials),
  register: (userData) => apiMethods.post(endpoints.register, userData),
  getProfile: () => apiMethods.get(endpoints.profile),
  updateProfile: (profileData) => apiMethods.put(endpoints.profile, profileData),
  changePassword: (passwordData) => apiMethods.put(endpoints.changePassword, passwordData),
  forgotPassword: (email) => apiMethods.post(endpoints.forgotPassword, { email }),
  resetPassword: (token, newPassword) => apiMethods.post(endpoints.resetPassword, { token, newPassword }),
  verifyEmail: (token) => apiMethods.get(`${endpoints.verifyEmail}/${token}`),
  resendVerification: (email) => apiMethods.post(endpoints.resendVerification, { email })
}

export const usersAPI = {
  getUsers: (params = {}) => apiMethods.get(endpoints.users, { params }),
  getUserById: (id) => apiMethods.get(endpoints.userById(id)),
  updateUser: (id, userData) => apiMethods.put(endpoints.userById(id), userData),
  deleteUser: (id) => apiMethods.delete(endpoints.userById(id))
}

export const reportsAPI = {
  getReports: (params = {}) => apiMethods.get(endpoints.reports, { params }),
  getReportById: (id) => apiMethods.get(endpoints.reportById(id)),
  createReport: (reportData) => apiMethods.post(endpoints.reports, reportData),
  updateReport: (id, reportData) => apiMethods.put(endpoints.reportById(id), reportData),
  deleteReport: (id) => apiMethods.delete(endpoints.reportById(id)),
  getReportsByLocation: (params = {}) => apiMethods.get(endpoints.reportsByLocation, { params }),
  getMyReports: (params = {}) => apiMethods.get(endpoints.myReports, { params }),
  getOutbreakRiskReports: (params = {}) => apiMethods.get(endpoints.outbreakRiskReports, { params }),
  getReportStatistics: (params = {}) => apiMethods.get(endpoints.reportStatistics, { params }),
  exportReports: (params = {}) => apiMethods.get(endpoints.exportReports, { params }),
  updateReportStatus: (id, statusData) => apiMethods.patch(endpoints.updateReportStatus(id), statusData),
  addInvestigationNotes: (id, notesData) => apiMethods.post(endpoints.addInvestigationNotes(id), notesData)
}

export const alertsAPI = {
  getAlerts: (params = {}) => apiMethods.get(endpoints.alerts, { params }),
  getAlertById: (id) => apiMethods.get(endpoints.alertById(id)),
  createAlert: (alertData) => apiMethods.post(endpoints.alerts, alertData),
  updateAlert: (id, alertData) => apiMethods.put(endpoints.alertById(id), alertData),
  deleteAlert: (id) => apiMethods.delete(endpoints.alertById(id)),
  getActiveAlerts: (params = {}) => apiMethods.get(endpoints.activeAlerts, { params }),
  getAlertStatistics: (params = {}) => apiMethods.get(endpoints.alertStatistics, { params }),
  sendTestAlert: (alertData) => apiMethods.post(endpoints.testAlert, alertData),
  acknowledgeAlert: (id, responseData) => apiMethods.post(endpoints.acknowledgeAlert(id), responseData),
  respondToAlert: (id, responseData) => apiMethods.post(endpoints.respondToAlert(id), responseData),
  escalateAlert: (id, escalationData) => apiMethods.post(endpoints.escalateAlert(id), escalationData)
}

export const waterQualityAPI = {
  getWaterQuality: (params = {}) => apiMethods.get(endpoints.waterQuality, { params }),
  getWaterQualityById: (id) => apiMethods.get(endpoints.waterQualityById(id)),
  createWaterQuality: (qualityData) => apiMethods.post(endpoints.waterQuality, qualityData),
  updateWaterQuality: (id, qualityData) => apiMethods.put(endpoints.waterQualityById(id), qualityData),
  deleteWaterQuality: (id) => apiMethods.delete(endpoints.waterQualityById(id)),
  getWaterQualityByLocation: (params = {}) => apiMethods.get(endpoints.waterQualityByLocation, { params }),
  getWaterQualityStatistics: (params = {}) => apiMethods.get(endpoints.waterQualityStatistics, { params }),
  exportWaterQuality: (params = {}) => apiMethods.get(endpoints.exportWaterQuality, { params })
}

export const mlAPI = {
  predictOutbreak: (predictionData) => apiMethods.post(endpoints.predictOutbreak, predictionData),
  analyzeWaterQuality: (analysisData) => apiMethods.post(endpoints.analyzeWaterQuality, analysisData),
  generateInsights: (insightsData) => apiMethods.post(endpoints.generateInsights, insightsData),
  getMLStatistics: (params = {}) => apiMethods.get(endpoints.mlStatistics, { params }),
  trainModel: (trainingData) => apiMethods.post(endpoints.trainModel, trainingData),
  getModelStatus: () => apiMethods.get(endpoints.modelStatus)
}

// Utility functions
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.message || 'An error occurred',
      status: error.response.status,
      data: error.response.data
    }
  } else if (error.request) {
    // Request was made but no response received
    return {
      message: 'Network error. Please check your connection.',
      status: 0,
      data: null
    }
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: 0,
      data: null
    }
  }
}

export const isNetworkError = (error) => {
  return !error.response && error.request
}

export const isServerError = (error) => {
  return error.response && error.response.status >= 500
}

export const isClientError = (error) => {
  return error.response && error.response.status >= 400 && error.response.status < 500
}

export const isUnauthorized = (error) => {
  return error.response && error.response.status === 401
}

export const isForbidden = (error) => {
  return error.response && error.response.status === 403
}

export const isNotFound = (error) => {
  return error.response && error.response.status === 404
}

export default api
