# Smart Health Surveillance and Early Warning System

An AI-powered health surveillance and early warning system designed to detect, monitor, and help prevent outbreaks of water-borne diseases in vulnerable communities, particularly in the Northeastern Region (NER) of India.

## 🌟 Features

### Core Functionality
- **AI-Powered Outbreak Prediction**: Machine learning models analyze health data to predict potential disease outbreaks
- **Real-time Water Quality Monitoring**: Continuous monitoring of water sources with IoT sensors and manual testing
- **Instant Alert System**: Immediate notifications to health officials and communities when health risks are detected
- **Community Health Reporting**: Easy-to-use mobile interface for community members to report health concerns
- **Geographic Health Mapping**: Visual mapping of health hotspots and risk areas
- **Comprehensive Analytics**: Detailed insights and trends analysis for data-driven decisions

### Technical Features
- **Multi-language Support**: Support for English, Hindi, Assamese, and other regional languages
- **Offline Functionality**: Works in areas with limited internet connectivity
- **Mobile-First Design**: Optimized for mobile devices and low-bandwidth connections
- **Role-Based Access Control**: Different access levels for admins, health officers, ASHA workers, and citizens
- **Real-time Notifications**: SMS, email, and push notifications
- **Data Export**: Export reports and analytics in various formats

## 🏗️ Architecture

The system is built using a microservices architecture with the following components:

```
SmartHealthSurveillance/
│
├── backend/                      # Node.js + Express backend
│   ├── src/
│   │   ├── config/               # Database and environment configs
│   │   ├── controllers/          # API logic controllers
│   │   ├── models/               # MongoDB schemas
│   │   ├── routes/               # Express API routes
│   │   ├── middleware/           # Authentication and validation
│   │   ├── utils/                # Helper functions
│   │   └── server.js             # Main server file
│   ├── package.json
│   └── config.env                # Environment variables
│
├── frontend/                     # Next.js frontend
│   ├── app/                      # Next.js App Router pages
│   ├── components/               # Reusable UI components
│   ├── services/                 # API service functions
│   ├── context/                  # React context providers
│   ├── styles/                   # Global styles and Tailwind CSS
│   └── package.json
│
├── ml-model/                     # Python ML API
│   ├── ml_api.py                 # Flask ML API server
│   ├── requirements.txt          # Python dependencies
│   └── Dockerfile                # ML API container
│
├── docs/                         # Documentation
├── docker-compose.yml            # Multi-container setup
├── mongodb-init.js               # Database initialization
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.9+
- MongoDB 5.0+
- Docker and Docker Compose (optional)

### Option 1: Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SmartHealthSurveillance
   ```

2. **Start all services**
   ```bash
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - ML API: http://localhost:8000
   - MongoDB: localhost:27017

### Option 2: Manual Setup

1. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp config.env.example .env
   # Edit .env with your configuration
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **ML API Setup**
   ```bash
   cd ml-model
   pip install -r requirements.txt
   python ml_api.py
   ```

4. **Database Setup**
   ```bash
   # Start MongoDB
   mongod
   
   # Import initial data (optional)
   mongo < mongodb-init.js
   ```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Database
MONGODB_URI=mongodb://localhost:27017/smart_health_surveillance
DB_NAME=smart_health_surveillance

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# SMS (Twilio)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# ML API
ML_API_URL=http://localhost:8000
ML_API_KEY=your_ml_api_key
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_ML_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:5000
```

## 📱 User Roles and Permissions

### Administrator
- Full system access
- User management
- System configuration
- Analytics and reporting

### Health Officer
- View all reports and alerts
- Create and manage alerts
- Water quality testing
- Analytics and reporting
- User management (limited)

### ASHA Worker
- Create health reports
- View assigned area reports
- Water quality testing
- Basic analytics

### Community Volunteer
- Create health reports
- View public alerts
- Basic reporting

### Citizen
- Create health reports
- View public alerts
- Personal profile management

## 🔍 API Documentation

### Authentication Endpoints
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/forgot-password` - Forgot password
- `POST /api/users/reset-password` - Reset password

### Health Reports Endpoints
- `GET /api/reports` - Get all reports
- `POST /api/reports` - Create health report
- `GET /api/reports/:id` - Get specific report
- `PUT /api/reports/:id` - Update report
- `DELETE /api/reports/:id` - Delete report
- `GET /api/reports/statistics` - Get report statistics

### Alerts Endpoints
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create alert
- `GET /api/alerts/:id` - Get specific alert
- `PUT /api/alerts/:id` - Update alert
- `POST /api/alerts/:id/acknowledge` - Acknowledge alert

### ML/AI Endpoints
- `POST /api/ml/predict-outbreak` - Predict outbreak risk
- `POST /api/ml/analyze-water-quality` - Analyze water quality
- `POST /api/ml/generate-insights` - Generate insights
- `GET /api/ml/statistics` - Get ML statistics

## 🧠 Machine Learning Models

### Outbreak Prediction Model
- **Algorithm**: Random Forest Classifier
- **Features**: Symptoms, suspected diseases, water quality, environmental factors
- **Output**: Risk score (0-100) and risk level (low/medium/high)

### Water Quality Analysis Model
- **Algorithm**: Random Forest Regressor
- **Features**: Physical, chemical, and biological parameters
- **Output**: Contamination risk score and recommendations

### Model Training
```bash
# Train models with new data
curl -X POST http://localhost:8000/train-model \
  -H "Content-Type: application/json" \
  -d '{"model_type": "outbreak_prediction"}'
```

## 📊 Database Schema

### Users Collection
```javascript
{
  name: String,
  email: String (unique),
  phone: String (unique),
  password: String (hashed),
  role: Enum ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen'],
  location: {
    state: String,
    district: String,
    block: String,
    village: String,
    coordinates: { latitude: Number, longitude: Number }
  },
  isActive: Boolean,
  isVerified: Boolean
}
```

### Health Reports Collection
```javascript
{
  reporter: ObjectId (User),
  patient: {
    name: String,
    age: Number,
    gender: Enum ['male', 'female', 'other']
  },
  location: { /* same as user location */ },
  symptoms: [{
    name: String,
    severity: Enum ['mild', 'moderate', 'severe'],
    duration: Number
  }],
  suspectedDiseases: [String],
  waterSource: {
    type: Enum ['tap', 'well', 'hand_pump', 'river', 'pond', 'tank'],
    isTested: Boolean,
    testResults: Object
  },
  severity: Enum ['low', 'medium', 'high', 'critical'],
  status: Enum ['reported', 'under_investigation', 'confirmed', 'resolved'],
  outbreakRisk: {
    score: Number,
    factors: [String]
  }
}
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Comprehensive validation on all inputs
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Configured CORS for cross-origin requests
- **Helmet Security**: Security headers with Helmet.js
- **Data Encryption**: Sensitive data encryption at rest

## 📱 Mobile Support

The frontend is built with mobile-first design principles:
- Responsive design for all screen sizes
- Touch-friendly interface
- Offline functionality with service workers
- Progressive Web App (PWA) capabilities
- Optimized for low-bandwidth connections

## 🌐 Internationalization

Currently supports:
- English (en)
- Hindi (hi)
- Assamese (as)
- Bengali (bn)
- Manipuri (mni)
- And more regional languages

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### ML API Tests
```bash
cd ml-model
python -m pytest
```

## 📈 Performance Monitoring

- **Health Checks**: Built-in health check endpoints
- **Logging**: Comprehensive logging with Winston
- **Metrics**: Performance metrics collection
- **Error Tracking**: Centralized error tracking

## 🚀 Deployment

### Production Deployment

1. **Environment Setup**
   ```bash
   # Set production environment variables
   export NODE_ENV=production
   export MONGODB_URI=mongodb://production-server:27017/smart_health_surveillance
   ```

2. **Build Applications**
   ```bash
   # Build backend
   cd backend && npm run build
   
   # Build frontend
   cd frontend && npm run build
   
   # Build ML API
   cd ml-model && docker build -t smart-health-ml .
   ```

3. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

### Cloud Deployment

The application can be deployed on:
- AWS (EC2, ECS, Lambda)
- Google Cloud Platform
- Microsoft Azure
- DigitalOcean
- Heroku

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Ministry of Health and Family Welfare, India
- Northeastern Regional Health Authorities
- ASHA Workers and Community Health Volunteers
- Open source community for various libraries and tools

## 📞 Support

For support and questions:
- Email: support@smarthealth.com
- Documentation: [docs.smarthealth.com](https://docs.smarthealth.com)
- Issues: [GitHub Issues](https://github.com/smarthealth/issues)

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Core health reporting system
- ✅ Basic AI/ML integration
- ✅ Alert system
- ✅ User management

### Phase 2 (Next 3 months)
- 🔄 Advanced analytics dashboard
- 🔄 Mobile app (React Native)
- 🔄 IoT sensor integration
- 🔄 Multi-language support

### Phase 3 (Next 6 months)
- 📋 Advanced ML models
- 📋 Predictive analytics
- 📋 Integration with government systems
- 📋 Advanced reporting features

---

**Built with ❤️ for public health in the Northeastern Region of India**
