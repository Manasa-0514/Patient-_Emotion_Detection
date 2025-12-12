const express = require('express');
const router = express.Router();
const dataGenerator = require('../services/dataGenerator');

// Get overall statistics
router.get('/', (req, res) => {
  const stats = dataGenerator.generateStatistics();
  
  res.json({
    success: true,
    data: stats,
    timestamp: new Date().toISOString()
  });
});

// Get behavior trends
router.get('/trends', (req, res) => {
  const { hours = 24, interval = 60 } = req.query; // interval in minutes
  
  const trends = dataGenerator.generateBehaviorTrends(
    parseInt(hours),
    parseInt(interval)
  );
  
  res.json({
    success: true,
    period: `${hours} hours`,
    interval: `${interval} minutes`,
    data: trends,
    generatedAt: new Date().toISOString()
  });
});

// Get risk distribution
router.get('/risk-distribution', (req, res) => {
  const distribution = dataGenerator.generateRiskDistribution();
  
  res.json({
    success: true,
    data: distribution,
    timestamp: new Date().toISOString()
  });
});

// Get emotion statistics
router.get('/emotions', (req, res) => {
  const { patientId } = req.query;
  
  const emotions = dataGenerator.generateEmotionStats(patientId);
  
  res.json({
    success: true,
    patientId: patientId || 'aggregated',
    data: emotions,
    timestamp: new Date().toISOString()
  });
});

// Get hourly statistics
router.get('/hourly', (req, res) => {
  const { hours = 24 } = req.query;
  
  const hourlyStats = dataGenerator.generateHourlyStats(parseInt(hours));
  
  res.json({
    success: true,
    period: `${hours} hours`,
    data: hourlyStats,
    timestamp: new Date().toISOString()
  });
});

// Get comparison statistics (vs yesterday, vs last week)
router.get('/comparison', (req, res) => {
  const comparisons = dataGenerator.generateComparisonStats();
  
  res.json({
    success: true,
    data: comparisons,
    timestamp: new Date().toISOString()
  });
});

// Get prediction accuracy
router.get('/accuracy', (req, res) => {
  const accuracy = dataGenerator.generateAccuracyStats();
  
  res.json({
    success: true,
    data: accuracy,
    timestamp: new Date().toISOString()
  });
});

// Get system performance metrics
router.get('/performance', (req, res) => {
  const performance = dataGenerator.generatePerformanceMetrics();
  
  res.json({
    success: true,
    data: performance,
    timestamp: new Date().toISOString()
  });
});

// Get patient-specific statistics
router.get('/patient/:patientId', (req, res) => {
  const { patientId } = req.params;
  const { days = 7 } = req.query;
  
  const patientStats = dataGenerator.generatePatientStats(
    patientId,
    parseInt(days)
  );
  
  res.json({
    success: true,
    patientId,
    period: `${days} days`,
    data: patientStats,
    timestamp: new Date().toISOString()
  });
});

// Get real-time metrics
router.get('/realtime', (req, res) => {
  const realtime = dataGenerator.generateRealtimeMetrics();
  
  res.json({
    success: true,
    data: realtime,
    timestamp: new Date().toISOString()
  });
});

// Export statistics (simulated)
router.post('/export', (req, res) => {
  const { format = 'json', type = 'all' } = req.body;
  
  // Simulate export generation
  setTimeout(() => {
    const exportData = dataGenerator.generateExportData(type);
    
    if (format === 'csv') {
      // In real implementation, convert to CSV
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=statistics.csv');
      res.send('CSV export would be generated here');
    } else {
      res.json({
        success: true,
        message: 'Export generated successfully',
        format,
        type,
        data: exportData,
        downloadUrl: `/api/statistics/export/${Date.now()}.${format}`,
        expiresAt: new Date(Date.now() + 3600000).toISOString() // 1 hour
      });
    }
  }, 2000);
});

module.exports = router;