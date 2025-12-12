const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

// Import routes
const patientRoutes = require('./routes/patients');
const analysisRoutes = require('./routes/analysis');
const alertRoutes = require('./routes/alerts');
const statisticsRoutes = require('./routes/statistics');

// Import services
const webSocketService = require('./services/webSocketService');
const aiService = require('./services/aiService');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use('/api/patients', patientRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/statistics', statisticsRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      ai: 'running',
      websocket: 'running',
      database: 'simulated'
    }
  });
});

// AI Model endpoints
app.post('/api/ai/predict', async (req, res) => {
  try {
    const prediction = await aiService.predictBehavior(req.body);
    res.json(prediction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/ai/trends', (req, res) => {
  try {
    const trends = aiService.generateTrendData();
    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WebSocket setup
const wss = new WebSocket.Server({ server });
webSocketService.initialize(wss);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    availableEndpoints: {
      patients: ['GET /api/patients', 'GET /api/patients/:id'],
      analysis: ['POST /api/analysis/start', 'POST /api/analysis/stop'],
      alerts: ['GET /api/alerts', 'POST /api/alerts/:id/acknowledge'],
      statistics: ['GET /api/statistics'],
      ai: ['POST /api/ai/predict', 'GET /api/ai/trends'],
      health: ['GET /api/health']
    }
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 WebSocket server running on ws://localhost:${PORT}`);
  console.log(`🔌 Health check: http://localhost:${PORT}/api/health`);
});