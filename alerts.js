const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const dataGenerator = require('../services/dataGenerator');

// In-memory alert storage
let alerts = dataGenerator.generateMockAlerts(10);
let alertHistory = [];

// Get all alerts
router.get('/', (req, res) => {
  const { 
    severity, 
    type, 
    acknowledged, 
    resolved, 
    startDate, 
    endDate,
    limit = 50 
  } = req.query;
  
  let filteredAlerts = [...alerts];

  // Filter by severity
  if (severity) {
    filteredAlerts = filteredAlerts.filter(a => 
      a.severity.toLowerCase() === severity.toLowerCase()
    );
  }

  // Filter by type
  if (type) {
    filteredAlerts = filteredAlerts.filter(a => 
      a.type.toLowerCase() === type.toLowerCase()
    );
  }

  // Filter by acknowledged status
  if (acknowledged !== undefined) {
    const isAcknowledged = acknowledged === 'true';
    filteredAlerts = filteredAlerts.filter(a => 
      a.acknowledged === isAcknowledged
    );
  }

  // Filter by resolved status
  if (resolved !== undefined) {
    const isResolved = resolved === 'true';
    filteredAlerts = filteredAlerts.filter(a => 
      a.resolved === isResolved
    );
  }

  // Filter by date range
  if (startDate) {
    filteredAlerts = filteredAlerts.filter(a => 
      new Date(a.timestamp) >= new Date(startDate)
    );
  }

  if (endDate) {
    filteredAlerts = filteredAlerts.filter(a => 
      new Date(a.timestamp) <= new Date(endDate)
    );
  }

  // Sort by timestamp (newest first)
  filteredAlerts.sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  // Apply limit
  filteredAlerts = filteredAlerts.slice(0, parseInt(limit));

  res.json({
    success: true,
    count: filteredAlerts.length,
    data: filteredAlerts.map(a => a.toJSON())
  });
});

// Get unacknowledged alerts
router.get('/unacknowledged', (req, res) => {
  const unacknowledgedAlerts = alerts
    .filter(a => !a.acknowledged)
    .sort((a, b) => {
      // Sort by severity first, then timestamp
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      if (severityOrder[a.severity] !== severityOrder[b.severity]) {
        return severityOrder[a.severity] - severityOrder[b.severity];
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    });

  res.json({
    success: true,
    count: unacknowledgedAlerts.length,
    data: unacknowledgedAlerts.map(a => a.toJSON())
  });
});

// Get critical alerts
router.get('/critical', (req, res) => {
  const criticalAlerts = alerts
    .filter(a => a.severity === 'critical' && !a.resolved)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json({
    success: true,
    count: criticalAlerts.length,
    data: criticalAlerts.map(a => a.toJSON())
  });
});

// Acknowledge alert
router.post('/:id/acknowledge', (req, res) => {
  const { user = 'system' } = req.body;
  const alert = alerts.find(a => a.id === req.params.id);
  
  if (!alert) {
    return res.status(404).json({
      success: false,
      message: 'Alert not found'
    });
  }

  alert.acknowledge(user);
  
  alertHistory.push({
    action: 'acknowledge',
    alertId: alert.id,
    user,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Alert acknowledged',
    data: alert.toJSON()
  });
});

// Resolve alert
router.post('/:id/resolve', (req, res) => {
  const { user = 'system', notes } = req.body;
  const alert = alerts.find(a => a.id === req.params.id);
  
  if (!alert) {
    return res.status(404).json({
      success: false,
      message: 'Alert not found'
    });
  }

  alert.resolve(user);
  if (notes) {
    alert.details.notes = notes;
  }
  
  alertHistory.push({
    action: 'resolve',
    alertId: alert.id,
    user,
    notes,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: 'Alert resolved',
    data: alert.toJSON()
  });
});

// Create new alert
router.post('/', (req, res) => {
  const { 
    type, 
    severity, 
    patientId, 
    patientName, 
    room, 
    message, 
    details 
  } = req.body;
  
  if (!type || !severity || !message) {
    return res.status(400).json({
      success: false,
      message: 'Type, severity, and message are required'
    });
  }

  const alert = new Alert({
    type,
    severity,
    patientId,
    patientName,
    room,
    message,
    details
  });

  alerts.push(alert);
  
  alertHistory.push({
    action: 'create',
    alertId: alert.id,
    timestamp: new Date().toISOString()
  });

  res.status(201).json({
    success: true,
    message: 'Alert created',
    data: alert.toJSON()
  });
});

// Get alert statistics
router.get('/statistics', (req, res) => {
  const { hours = 24 } = req.query;
  const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  const recentAlerts = alerts.filter(a => 
    new Date(a.timestamp) >= cutoffTime
  );

  const stats = {
    total: recentAlerts.length,
    bySeverity: {
      critical: recentAlerts.filter(a => a.severity === 'critical').length,
      high: recentAlerts.filter(a => a.severity === 'high').length,
      medium: recentAlerts.filter(a => a.severity === 'medium').length,
      low: recentAlerts.filter(a => a.severity === 'low').length
    },
    byType: {
      behavior: recentAlerts.filter(a => a.type === 'behavior').length,
      system: recentAlerts.filter(a => a.type === 'system').length,
      emergency: recentAlerts.filter(a => a.type === 'emergency').length
    },
    acknowledgementRate: recentAlerts.length > 0 
      ? (recentAlerts.filter(a => a.acknowledged).length / recentAlerts.length) * 100
      : 0,
    resolutionRate: recentAlerts.length > 0 
      ? (recentAlerts.filter(a => a.resolved).length / recentAlerts.length) * 100
      : 0,
    averageResponseTime: calculateAverageResponseTime(recentAlerts),
    peakHour: calculatePeakHour(recentAlerts)
  };

  res.json({
    success: true,
    period: `${hours} hours`,
    data: stats,
    timestamp: new Date().toISOString()
  });
});

// Get alert history for a patient
router.get('/patient/:patientId', (req, res) => {
  const patientAlerts = alerts
    .filter(a => a.patientId === req.params.patientId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json({
    success: true,
    count: patientAlerts.length,
    patientId: req.params.patientId,
    data: patientAlerts.map(a => a.toJSON())
  });
});

// Bulk acknowledge alerts
router.post('/bulk/acknowledge', (req, res) => {
  const { alertIds, user = 'system' } = req.body;
  
  if (!alertIds || !Array.isArray(alertIds)) {
    return res.status(400).json({
      success: false,
      message: 'alertIds array is required'
    });
  }

  let acknowledgedCount = 0;
  
  alertIds.forEach(alertId => {
    const alert = alerts.find(a => a.id === alertId);
    if (alert && !alert.acknowledged) {
      alert.acknowledge(user);
      acknowledgedCount++;
    }
  });

  res.json({
    success: true,
    message: `Acknowledged ${acknowledgedCount} alerts`,
    acknowledgedCount
  });
});

// Helper functions
function calculateAverageResponseTime(alerts) {
  const resolvedAlerts = alerts.filter(a => a.resolved && a.acknowledged);
  if (resolvedAlerts.length === 0) return 0;
  
  const totalTime = resolvedAlerts.reduce((sum, alert) => {
    const responseTime = (new Date(alert.resolvedAt) - new Date(alert.timestamp)) / 1000;
    return sum + responseTime;
  }, 0);
  
  return Math.round(totalTime / resolvedAlerts.length);
}

function calculatePeakHour(alerts) {
  if (alerts.length === 0) return 'N/A';
  
  const hourCounts = new Array(24).fill(0);
  alerts.forEach(alert => {
    const hour = new Date(alert.timestamp).getHours();
    hourCounts[hour]++;
  });
  
  const peakHour = hourCounts.indexOf(Math.max(...hourCounts));
  return `${peakHour.toString().padStart(2, '0')}:00`;
}

module.exports = router;