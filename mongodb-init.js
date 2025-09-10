// MongoDB initialization script for Smart Health Surveillance System

// Switch to the application database
db = db.getSiblingDB('smart_health_surveillance');

// Create application user
db.createUser({
  user: 'app_user',
  pwd: 'app_password_123',
  roles: [
    {
      role: 'readWrite',
      db: 'smart_health_surveillance'
    }
  ]
});

// Create collections with validation rules
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'phone', 'password', 'role', 'location'],
      properties: {
        name: {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        phone: {
          bsonType: 'string',
          pattern: '^[6-9]\\d{9}$'
        },
        role: {
          bsonType: 'string',
          enum: ['admin', 'health_officer', 'asha_worker', 'community_volunteer', 'citizen']
        },
        isActive: {
          bsonType: 'bool'
        },
        isVerified: {
          bsonType: 'bool'
        }
      }
    }
  }
});

db.createCollection('healthreports', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['reporter', 'patient', 'location', 'symptoms'],
      properties: {
        reporter: {
          bsonType: 'objectId'
        },
        'patient.name': {
          bsonType: 'string',
          minLength: 2,
          maxLength: 50
        },
        'patient.age': {
          bsonType: 'int',
          minimum: 0,
          maximum: 120
        },
        'patient.gender': {
          bsonType: 'string',
          enum: ['male', 'female', 'other']
        },
        symptoms: {
          bsonType: 'array',
          minItems: 1
        },
        severity: {
          bsonType: 'string',
          enum: ['low', 'medium', 'high', 'critical']
        },
        status: {
          bsonType: 'string',
          enum: ['reported', 'under_investigation', 'confirmed', 'resolved', 'false_alarm']
        }
      }
    }
  }
});

db.createCollection('waterquality', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['location', 'waterSource', 'testResults', 'testedBy'],
      properties: {
        'waterSource.type': {
          bsonType: 'string',
          enum: ['tap', 'well', 'hand_pump', 'river', 'pond', 'tank', 'borewell', 'other']
        },
        overallStatus: {
          bsonType: 'string',
          enum: ['excellent', 'good', 'acceptable', 'poor', 'unsafe']
        },
        riskLevel: {
          bsonType: 'string',
          enum: ['low', 'medium', 'high', 'critical']
        },
        testedBy: {
          bsonType: 'objectId'
        }
      }
    }
  }
});

db.createCollection('alerts', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['title', 'description', 'type', 'severity', 'priority', 'scope', 'createdBy'],
      properties: {
        title: {
          bsonType: 'string',
          minLength: 5,
          maxLength: 200
        },
        description: {
          bsonType: 'string',
          minLength: 10,
          maxLength: 1000
        },
        type: {
          bsonType: 'string',
          enum: ['outbreak_risk', 'water_contamination', 'health_emergency', 'preventive_action', 'system_maintenance', 'public_health_announcement']
        },
        severity: {
          bsonType: 'string',
          enum: ['low', 'medium', 'high', 'critical']
        },
        priority: {
          bsonType: 'string',
          enum: ['low', 'medium', 'high', 'urgent']
        },
        status: {
          bsonType: 'string',
          enum: ['draft', 'active', 'acknowledged', 'resolved', 'cancelled']
        },
        createdBy: {
          bsonType: 'objectId'
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ phone: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ 'location.state': 1, 'location.district': 1 });

db.healthreports.createIndex({ reporter: 1 });
db.healthreports.createIndex({ 'location.state': 1, 'location.district': 1, 'location.block': 1 });
db.healthreports.createIndex({ status: 1 });
db.healthreports.createIndex({ severity: 1 });
db.healthreports.createIndex({ suspectedDiseases: 1 });
db.healthreports.createIndex({ createdAt: -1 });
db.healthreports.createIndex({ 'outbreakRisk.score': -1 });

db.waterquality.createIndex({ 'location.state': 1, 'location.district': 1, 'location.block': 1 });
db.waterquality.createIndex({ 'waterSource.type': 1 });
db.waterquality.createIndex({ overallStatus: 1 });
db.waterquality.createIndex({ riskLevel: 1 });
db.waterquality.createIndex({ testDate: -1 });
db.waterquality.createIndex({ testedBy: 1 });

db.alerts.createIndex({ type: 1 });
db.alerts.createIndex({ severity: 1 });
db.alerts.createIndex({ priority: 1 });
db.alerts.createIndex({ status: 1 });
db.alerts.createIndex({ 'scope.type': 1 });
db.alerts.createIndex({ 'scope.locations.state': 1, 'scope.locations.district': 1 });
db.alerts.createIndex({ validFrom: 1, validUntil: 1 });
db.alerts.createIndex({ createdAt: -1 });
db.alerts.createIndex({ isMLGenerated: 1 });

// Insert sample data
db.users.insertMany([
  {
    name: 'Admin User',
    email: 'admin@smarthealth.com',
    phone: '9876543210',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8Kz8Kz8K', // password123
    role: 'admin',
    location: {
      state: 'Assam',
      district: 'Kamrup',
      block: 'Dispur',
      village: 'Dispur'
    },
    language: 'en',
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'Dr. Health Officer',
    email: 'health.officer@smarthealth.com',
    phone: '9876543211',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8Kz8Kz8K', // password123
    role: 'health_officer',
    location: {
      state: 'Assam',
      district: 'Kamrup',
      block: 'Dispur',
      village: 'Dispur'
    },
    language: 'en',
    isActive: true,
    isVerified: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: 'ASHA Worker',
    email: 'asha.worker@smarthealth.com',
    phone: '9876543212',
    password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8Kz8Kz8K', // password123
    role: 'asha_worker',
    location: {
      state: 'Assam',
      district: 'Kamrup',
      block: 'Dispur',
      village: 'Dispur'
    },
    language: 'as',
    isActive: true,
    isVerified: true,
    assignedAreas: [
      {
        state: 'Assam',
        district: 'Kamrup',
        block: 'Dispur',
        village: 'Dispur'
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  }
]);

print('Smart Health Surveillance database initialized successfully!');
print('Collections created: users, healthreports, waterquality, alerts');
print('Sample users created with password: password123');
