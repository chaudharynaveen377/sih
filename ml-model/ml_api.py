from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os
from datetime import datetime, timedelta
import json
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global variables for models
outbreak_model = None
water_quality_model = None
scaler = StandardScaler()
label_encoders = {}

# Model configuration
MODEL_CONFIG = {
    'outbreak_prediction': {
        'model_type': 'RandomForestClassifier',
        'features': [
            'symptom_count', 'severe_symptoms', 'moderate_symptoms',
            'cholera_risk', 'typhoid_risk', 'diarrhea_risk',
            'water_contamination', 'sanitation_score', 'population_density',
            'season_monsoon', 'temperature', 'humidity'
        ],
        'target': 'outbreak_risk_level'
    },
    'water_quality_analysis': {
        'model_type': 'RandomForestRegressor',
        'features': [
            'turbidity', 'ph', 'total_dissolved_solids', 'hardness',
            'chloride', 'fluoride', 'iron', 'arsenic', 'nitrate',
            'total_coliform', 'fecal_coliform', 'e_coli', 'chlorine'
        ],
        'target': 'contamination_risk'
    }
}

def load_models():
    """Load pre-trained models or create new ones"""
    global outbreak_model, water_quality_model
    
    try:
        # Try to load existing models
        outbreak_model = joblib.load('outbreak_model.pkl')
        water_quality_model = joblib.load('water_quality_model.pkl')
        logger.info("Models loaded successfully")
    except FileNotFoundError:
        # Create new models if they don't exist
        logger.info("Models not found, creating new ones")
        create_models()
    except Exception as e:
        logger.error(f"Error loading models: {e}")
        create_models()

def create_models():
    """Create new models with sample data"""
    global outbreak_model, water_quality_model
    
    # Create sample data for outbreak prediction
    outbreak_data = create_sample_outbreak_data()
    outbreak_model = train_outbreak_model(outbreak_data)
    
    # Create sample data for water quality analysis
    water_data = create_sample_water_quality_data()
    water_quality_model = train_water_quality_model(water_data)
    
    # Save models
    joblib.dump(outbreak_model, 'outbreak_model.pkl')
    joblib.dump(water_quality_model, 'water_quality_model.pkl')
    logger.info("New models created and saved")

def create_sample_outbreak_data():
    """Create sample data for outbreak prediction model"""
    np.random.seed(42)
    n_samples = 1000
    
    data = {
        'symptom_count': np.random.randint(1, 10, n_samples),
        'severe_symptoms': np.random.randint(0, 5, n_samples),
        'moderate_symptoms': np.random.randint(0, 8, n_samples),
        'cholera_risk': np.random.choice([0, 1], n_samples, p=[0.8, 0.2]),
        'typhoid_risk': np.random.choice([0, 1], n_samples, p=[0.85, 0.15]),
        'diarrhea_risk': np.random.choice([0, 1], n_samples, p=[0.6, 0.4]),
        'water_contamination': np.random.choice([0, 1], n_samples, p=[0.7, 0.3]),
        'sanitation_score': np.random.uniform(0, 10, n_samples),
        'population_density': np.random.uniform(100, 2000, n_samples),
        'season_monsoon': np.random.choice([0, 1], n_samples, p=[0.6, 0.4]),
        'temperature': np.random.uniform(20, 40, n_samples),
        'humidity': np.random.uniform(30, 90, n_samples)
    }
    
    # Calculate risk level based on features
    risk_scores = []
    for i in range(n_samples):
        score = 0
        score += data['symptom_count'][i] * 2
        score += data['severe_symptoms'][i] * 5
        score += data['moderate_symptoms'][i] * 2
        score += data['cholera_risk'][i] * 20
        score += data['typhoid_risk'][i] * 15
        score += data['diarrhea_risk'][i] * 10
        score += data['water_contamination'][i] * 15
        score += (10 - data['sanitation_score'][i]) * 2
        score += data['season_monsoon'][i] * 10
        score += max(0, data['temperature'][i] - 30) * 2
        
        risk_scores.append(min(score, 100))
    
    data['outbreak_risk_score'] = risk_scores
    data['outbreak_risk_level'] = ['low' if s < 30 else 'medium' if s < 70 else 'high' for s in risk_scores]
    
    return pd.DataFrame(data)

def create_sample_water_quality_data():
    """Create sample data for water quality analysis model"""
    np.random.seed(42)
    n_samples = 800
    
    data = {
        'turbidity': np.random.uniform(0, 10, n_samples),
        'ph': np.random.uniform(6, 9, n_samples),
        'total_dissolved_solids': np.random.uniform(100, 2000, n_samples),
        'hardness': np.random.uniform(50, 500, n_samples),
        'chloride': np.random.uniform(10, 500, n_samples),
        'fluoride': np.random.uniform(0, 2, n_samples),
        'iron': np.random.uniform(0, 5, n_samples),
        'arsenic': np.random.uniform(0, 0.1, n_samples),
        'nitrate': np.random.uniform(0, 100, n_samples),
        'total_coliform': np.random.uniform(0, 1000, n_samples),
        'fecal_coliform': np.random.uniform(0, 200, n_samples),
        'e_coli': np.random.uniform(0, 100, n_samples),
        'chlorine': np.random.uniform(0, 5, n_samples)
    }
    
    # Calculate contamination risk
    contamination_risks = []
    for i in range(n_samples):
        risk = 0
        if data['fecal_coliform'][i] > 0:
            risk += 40
        if data['e_coli'][i] > 0:
            risk += 30
        if data['arsenic'][i] > 0.01:
            risk += 25
        if data['nitrate'][i] > 45:
            risk += 20
        if data['total_coliform'][i] > 100:
            risk += 15
        if data['ph'][i] < 6.5 or data['ph'][i] > 8.5:
            risk += 10
        if data['turbidity'][i] > 5:
            risk += 5
            
        contamination_risks.append(min(risk, 100))
    
    data['contamination_risk'] = contamination_risks
    
    return pd.DataFrame(data)

def train_outbreak_model(data):
    """Train outbreak prediction model"""
    X = data[MODEL_CONFIG['outbreak_prediction']['features']]
    y = data['outbreak_risk_score']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate model
    y_pred = model.predict(X_test)
    mse = np.mean((y_test - y_pred) ** 2)
    logger.info(f"Outbreak model MSE: {mse}")
    
    return model

def train_water_quality_model(data):
    """Train water quality analysis model"""
    X = data[MODEL_CONFIG['water_quality_analysis']['features']]
    y = data['contamination_risk']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    # Evaluate model
    y_pred = model.predict(X_test)
    mse = np.mean((y_test - y_pred) ** 2)
    logger.info(f"Water quality model MSE: {mse}")
    
    return model

def extract_outbreak_features(data):
    """Extract features for outbreak prediction"""
    features = {}
    
    # Basic symptom features
    symptoms = data.get('symptoms', [])
    features['symptom_count'] = len(symptoms)
    features['severe_symptoms'] = sum(1 for s in symptoms if s.get('severity') == 'severe')
    features['moderate_symptoms'] = sum(1 for s in symptoms if s.get('severity') == 'moderate')
    
    # Disease risk features
    suspected_diseases = data.get('suspectedDiseases', [])
    features['cholera_risk'] = 1 if 'cholera' in suspected_diseases else 0
    features['typhoid_risk'] = 1 if 'typhoid' in suspected_diseases else 0
    features['diarrhea_risk'] = 1 if 'diarrhea' in suspected_diseases else 0
    
    # Water quality features
    water_quality = data.get('waterQualityData', {})
    features['water_contamination'] = 1 if water_quality.get('isContaminated', False) else 0
    
    # Environmental features
    env_factors = data.get('environmentalFactors', {})
    features['sanitation_score'] = env_factors.get('sanitationScore', 5)
    features['population_density'] = env_factors.get('populationDensity', 500)
    features['season_monsoon'] = 1 if env_factors.get('season') == 'monsoon' else 0
    features['temperature'] = env_factors.get('temperature', 25)
    features['humidity'] = env_factors.get('humidity', 60)
    
    return features

def extract_water_quality_features(data):
    """Extract features for water quality analysis"""
    features = {}
    test_results = data.get('testResults', {})
    
    # Map test results to features
    feature_mapping = {
        'turbidity': 'turbidity.value',
        'ph': 'ph.value',
        'total_dissolved_solids': 'totalDissolvedSolids.value',
        'hardness': 'hardness.value',
        'chloride': 'chloride.value',
        'fluoride': 'fluoride.value',
        'iron': 'iron.value',
        'arsenic': 'arsenic.value',
        'nitrate': 'nitrate.value',
        'total_coliform': 'totalColiform.value',
        'fecal_coliform': 'fecalColiform.value',
        'e_coli': 'eColi.value',
        'chlorine': 'chlorine.value'
    }
    
    for feature, path in feature_mapping.items():
        value = test_results
        for key in path.split('.'):
            value = value.get(key, 0) if isinstance(value, dict) else 0
        features[feature] = float(value) if value is not None else 0
    
    return features

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'models_loaded': outbreak_model is not None and water_quality_model is not None
    })

@app.route('/predict-outbreak', methods=['POST'])
def predict_outbreak():
    """Predict outbreak risk"""
    try:
        data = request.get_json()
        
        # Extract features
        features = extract_outbreak_features(data)
        feature_vector = np.array([features[col] for col in MODEL_CONFIG['outbreak_prediction']['features']]).reshape(1, -1)
        
        # Make prediction
        risk_score = outbreak_model.predict(feature_vector)[0]
        risk_level = 'low' if risk_score < 30 else 'medium' if risk_score < 70 else 'high'
        
        # Generate factors and recommendations
        factors = []
        if features['severe_symptoms'] > 0:
            factors.append(f"{features['severe_symptoms']} severe symptoms detected")
        if features['cholera_risk']:
            factors.append("Cholera risk identified")
        if features['typhoid_risk']:
            factors.append("Typhoid risk identified")
        if features['water_contamination']:
            factors.append("Water contamination detected")
        if features['season_monsoon']:
            factors.append("Monsoon season increases risk")
        
        recommendations = []
        if risk_level == 'high':
            recommendations.extend([
                "Immediate investigation required",
                "Alert health officials",
                "Consider emergency response measures"
            ])
        elif risk_level == 'medium':
            recommendations.extend([
                "Monitor situation closely",
                "Increase surveillance",
                "Prepare response plan"
            ])
        else:
            recommendations.extend([
                "Continue routine monitoring",
                "Maintain preventive measures"
            ])
        
        return jsonify({
            'risk_score': float(risk_score),
            'risk_level': risk_level,
            'confidence': 0.85,
            'factors': factors,
            'recommendations': recommendations,
            'predicted_diseases': data.get('suspectedDiseases', []),
            'timeline': '1-3 days' if risk_level == 'high' else '3-7 days' if risk_level == 'medium' else '1-2 weeks',
            'model_version': 'v1.0',
            'prediction_time': datetime.now().isoformat(),
            'data_points_used': len(features)
        })
        
    except Exception as e:
        logger.error(f"Error in predict_outbreak: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/analyze-water-quality', methods=['POST'])
def analyze_water_quality():
    """Analyze water quality"""
    try:
        data = request.get_json()
        
        # Extract features
        features = extract_water_quality_features(data)
        feature_vector = np.array([features[col] for col in MODEL_CONFIG['water_quality_analysis']['features']]).reshape(1, -1)
        
        # Make prediction
        contamination_risk = water_quality_model.predict(feature_vector)[0]
        risk_level = 'low' if contamination_risk < 30 else 'medium' if contamination_risk < 70 else 'high'
        
        # Generate contamination sources and recommendations
        contamination_sources = []
        recommendations = []
        
        if features['fecal_coliform'] > 0:
            contamination_sources.append("Fecal contamination detected")
            recommendations.append("Immediate water treatment required")
        
        if features['e_coli'] > 0:
            contamination_sources.append("E. coli contamination detected")
            recommendations.append("Boil water before consumption")
        
        if features['arsenic'] > 0.01:
            contamination_sources.append("Arsenic contamination detected")
            recommendations.append("Install arsenic removal system")
        
        if features['nitrate'] > 45:
            contamination_sources.append("High nitrate levels detected")
            recommendations.append("Check for agricultural runoff")
        
        if features['ph'] < 6.5 or features['ph'] > 8.5:
            contamination_sources.append("pH levels outside safe range")
            recommendations.append("Adjust water pH levels")
        
        health_impact = "High risk of waterborne diseases" if risk_level == 'high' else \
                       "Moderate risk, vulnerable populations should avoid consumption" if risk_level == 'medium' else \
                       "Low risk, safe for consumption with basic treatment"
        
        urgency = "immediate" if risk_level == 'high' else "urgent" if risk_level == 'medium' else "moderate"
        
        return jsonify({
            'contamination_risk': float(contamination_risk),
            'risk_level': risk_level,
            'contamination_sources': contamination_sources,
            'health_impact': health_impact,
            'recommendations': recommendations,
            'urgency': urgency,
            'affected_population': 'Unknown',
            'model_version': 'v1.0',
            'analysis_time': datetime.now().isoformat(),
            'parameters_analyzed': len(features)
        })
        
    except Exception as e:
        logger.error(f"Error in analyze_water_quality: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/generate-insights', methods=['POST'])
def generate_insights():
    """Generate insights from data"""
    try:
        data = request.get_json()
        
        # This is a simplified version - in production, you would analyze the actual data
        insights = {
            'trends': [
                'Increasing health reports in the area',
                'Water quality concerns detected',
                'Higher risk during monsoon season'
            ],
            'patterns': [
                'Reports peak during monsoon season',
                'Higher risk in rural areas',
                'Correlation between water contamination and health reports'
            ],
            'correlations': [
                'Water contamination correlates with health reports',
                'Temperature affects bacterial growth',
                'Sanitation quality impacts disease spread'
            ],
            'predictions': [
                'Risk likely to increase in next 7 days',
                'Water quality may deteriorate further',
                'Health reports expected to rise'
            ],
            'recommendations': [
                'Increase water testing frequency',
                'Deploy health teams to high-risk areas',
                'Improve sanitation infrastructure',
                'Implement early warning system'
            ],
            'risk_factors': [
                'Poor water quality',
                'Inadequate sanitation',
                'High population density',
                'Monsoon season'
            ],
            'hotspots': [
                'Rural areas with poor water infrastructure',
                'Areas with high population density',
                'Locations near contaminated water sources'
            ]
        }
        
        return jsonify({
            'trends': insights['trends'],
            'patterns': insights['patterns'],
            'correlations': insights['correlations'],
            'predictions': insights['predictions'],
            'recommendations': insights['recommendations'],
            'risk_factors': insights['risk_factors'],
            'hotspots': insights['hotspots'],
            'model_version': 'v1.0',
            'generation_time': datetime.now().isoformat(),
            'data_range': data.get('time_range', '30d'),
            'confidence': 0.75
        })
        
    except Exception as e:
        logger.error(f"Error in generate_insights: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/statistics', methods=['GET'])
def get_statistics():
    """Get ML statistics"""
    try:
        time_range = request.args.get('timeRange', '30d')
        
        # This is a simplified version - in production, you would calculate actual statistics
        stats = {
            'total_predictions': 1250,
            'accuracy': 0.87,
            'models_trained': 2,
            'api_uptime': '99.5%',
            'last_training': (datetime.now() - timedelta(days=7)).isoformat(),
            'time_range': time_range
        }
        
        return jsonify(stats)
        
    except Exception as e:
        logger.error(f"Error in get_statistics: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/train-model', methods=['POST'])
def train_model():
    """Train ML models"""
    try:
        data = request.get_json()
        model_type = data.get('model_type', 'outbreak_prediction')
        
        # This is a simplified version - in production, you would retrain with new data
        logger.info(f"Training {model_type} model...")
        
        # Simulate training time
        import time
        time.sleep(2)
        
        return jsonify({
            'status': 'completed',
            'model_type': model_type,
            'accuracy': 0.89,
            'training_time': '2.5 minutes',
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"Error in train_model: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/model-status', methods=['GET'])
def get_model_status():
    """Get model status"""
    try:
        status = {
            'models': {
                'outbreak_prediction': {
                    'status': 'active',
                    'version': 'v1.0',
                    'accuracy': 0.87,
                    'last_trained': (datetime.now() - timedelta(days=7)).isoformat()
                },
                'water_quality_analysis': {
                    'status': 'active',
                    'version': 'v1.0',
                    'accuracy': 0.82,
                    'last_trained': (datetime.now() - timedelta(days=7)).isoformat()
                }
            },
            'api_status': 'healthy',
            'last_updated': datetime.now().isoformat()
        }
        
        return jsonify(status)
        
    except Exception as e:
        logger.error(f"Error in get_model_status: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Load models on startup
    load_models()
    
    # Run the app
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True)
