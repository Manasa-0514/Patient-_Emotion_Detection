const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const dataGenerator = require('../services/dataGenerator');

// In-memory database simulation
let patients = dataGenerator.generateMockPatients(6);
let patientHistory = [];

// Get all patients
router.get('/', (req, res) => {
  const { status, minRisk, maxRisk, limit } = req.query;
  
  let filteredPatients = [...patients];

  // Filter by status
  if (status) {
    filteredPatients = filteredPatients.filter(p => 
      p.status.toLowerCase() === status.toLowerCase()
    );
  }

  // Filter by risk score range
  if (minRisk) {
    filteredPatients = filteredPatients.filter(p => 
      p.riskScore >= parseInt(minRisk)
    );
  }

  if (maxRisk) {
    filteredPatients = filteredPatients.filter(p => 
      p.riskScore <= parseInt(maxRisk)
    );
  }

  // Apply limit
  if (limit) {
    filteredPatients = filteredPatients.slice(0, parseInt(limit));
  }

  // Add some real-time variation
  filteredPatients = filteredPatients.map(patient => {
    const variation = patient.riskScore < 50 ? 5 : 10;
    const updatedRisk = Math.max(0, Math.min(100, 
      patient.riskScore + (Math.random() * variation * 2 - variation)
    ));
    
    const updatedPatient = new Patient(patient);
    updatedPatient.updateRiskScore(Math.round(updatedRisk));
    
    // Update emotions slightly
    const emotionKeys = Object.keys(updatedPatient.emotions);
    const randomEmotion = emotionKeys[Math.floor(Math.random() * emotionKeys.length)];
    updatedPatient.emotions[randomEmotion] = 
      Math.max(0, Math.min(100, updatedPatient.emotions[randomEmotion] + (Math.random() * 10 - 5)));
    
    return updatedPatient.toJSON();
  });

  res.json({
    success: true,
    count: filteredPatients.length,
    data: filteredPatients,
    timestamp: new Date().toISOString()
  });
});

// Get single patient by ID
router.get('/:id', (req, res) => {
  const patient = patients.find(p => p.id === req.params.id);
  
  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient not found'
    });
  }

  // Simulate real-time update
  const variation = patient.riskScore < 50 ? 3 : 7;
  const updatedRisk = Math.max(0, Math.min(100, 
    patient.riskScore + (Math.random() * variation * 2 - variation)
  ));
  
  const updatedPatient = new Patient(patient);
  updatedPatient.updateRiskScore(Math.round(updatedRisk));

  res.json({
    success: true,
    data: updatedPatient.toJSON()
  });
});

// Create new patient
router.post('/', (req, res) => {
  const { name, room } = req.body;
  
  if (!name || !room) {
    return res.status(400).json({
      success: false,
      message: 'Name and room are required'
    });
  }

  const patient = Patient.createMock();
  patient.name = name;
  patient.room = room;
  
  patients.push(patient);
  patientHistory.push({
    action: 'create',
    patientId: patient.id,
    timestamp: new Date().toISOString()
  });

  res.status(201).json({
    success: true,
    message: 'Patient created successfully',
    data: patient.toJSON()
  });
});

// Update patient
router.put('/:id', (req, res) => {
  const index = patients.findIndex(p => p.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Patient not found'
    });
  }

  const updatedData = req.body;
  const patient = new Patient(patients[index]);
  
  // Update patient data
  Object.keys(updatedData).forEach(key => {
    if (key !== 'id' && key !== 'createdAt') {
      patient[key] = updatedData[key];
    }
  });

  patient.lastUpdate = new Date().toISOString();
  patients[index] = patient;

  patientHistory.push({
    action: 'update',
    patientId: patient.id,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Patient updated successfully',
    data: patient.toJSON()
  });
});

// Delete patient
router.delete('/:id', (req, res) => {
  const index = patients.findIndex(p => p.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Patient not found'
    });
  }

  const deletedPatient = patients[index];
  patients.splice(index, 1);

  patientHistory.push({
    action: 'delete',
    patientId: deletedPatient.id,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Patient deleted successfully',
    data: deletedPatient.toJSON()
  });
});

// Get patient history
router.get('/:id/history', (req, res) => {
  const patient = patients.find(p => p.id === req.params.id);
  
  if (!patient) {
    return res.status(404).json({
      success: false,
      message: 'Patient not found'
    });
  }

  // Filter history for this patient
  const history = patientHistory.filter(h => h.patientId === req.params.id);

  res.json({
    success: true,
    count: history.length,
    data: history,
    patient: patient.toJSON()
  });
});

// Get patients by status
router.get('/status/:status', (req, res) => {
  const status = req.params.status.toLowerCase();
  const validStatuses = ['calm', 'anxious', 'agitated', 'aggressive'];
  
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid status. Valid statuses: calm, anxious, agitated, aggressive'
    });
  }

  const filteredPatients = patients
    .filter(p => p.status.toLowerCase() === status)
    .map(p => p.toJSON());

  res.json({
    success: true,
    count: filteredPatients.length,
    status: status,
    data: filteredPatients
  });
});

// Get high-risk patients
router.get('/monitoring/high-risk', (req, res) => {
  const highRiskPatients = patients
    .filter(p => p.riskScore >= 70)
    .map(p => p.toJSON())
    .sort((a, b) => b.riskScore - a.riskScore);

  res.json({
    success: true,
    count: highRiskPatients.length,
    threshold: 70,
    data: highRiskPatients,
    timestamp: new Date().toISOString()
  });
});

// Batch update patients (for simulation)
router.post('/batch/update', (req, res) => {
  const updates = req.body.updates || [];
  
  updates.forEach(update => {
    const patient = patients.find(p => p.id === update.id);
    if (patient) {
      if (update.riskScore !== undefined) {
        patient.updateRiskScore(update.riskScore);
      }
      if (update.emotions) {
        patient.updateEmotions(update.emotions);
      }
    }
  });

  res.json({
    success: true,
    message: `Updated ${updates.length} patients`,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;