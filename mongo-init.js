// MongoDB initialization script
// This script runs when the MongoDB container starts for the first time

db = db.getSiblingDB('sample_collection');

// Create collections with basic indexes
db.createCollection('users');
db.createCollection('companies');
db.createCollection('hospitals');
db.createCollection('agents');
db.createCollection('samples');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "role": 1, "isActive": 1 });

db.hospitals.createIndex({ "hospitalId": 1 }, { unique: true });
db.hospitals.createIndex({ "companyId": 1 });

db.agents.createIndex({ "agentId": 1 }, { unique: true });
db.agents.createIndex({ "companyId": 1, "status": 1 });

db.samples.createIndex({ "sampleId": 1 }, { unique: true });
db.samples.createIndex({ "assignedAgentId": 1, "status": 1 });
db.samples.createIndex({ "hospitalId": 1, "status": 1 });
db.samples.createIndex({ "status": 1, "priority": 1, "createdAt": -1 });

print('Database initialization completed');