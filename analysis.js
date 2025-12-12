const express = require('express');
const router = express.Router();
const Analysis = require('../models/Analysis');
const Patient = require('../models/Patient');
const aiService = require('../services/aiService');

// In-memory storage for analysis sessions
const activeAnalyses = new Map();

// Start analysis
router.post('/start', async (req, res) => {
  try {
    const { type, patientId, input } = req.body;
    
    if (!type || !['video', 'audio', 'fusion'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid analysis type. Must be: video, audio, or fusion'
      });
    }

    // Create new analysis session
    const analysis = new Analysis({
      type,
      patientId,
      input
    });

    analysis.start();
    activeAnalyses.set(analysis.id, analysis);

    // Simulate AI processing
    setTimeout(async () => {
      try {
        let output;
        
        if (type === 'video') {
          output = await aiService.analyzeVideo(input);
        } else if (type === 'audio') {
          output = await aiService.analyzeAudio(input);
        } else {
          output = await aiService.predictBehavior(input);
        }

        analysis.complete(output);
        
        // Update patient if patientId is provided
        if (patientId) {
          // In real implementation, you would update the patient record
          console.log(`Analysis completed for patient ${patientId}:`, output);
        }

      } catch (error) {
        analysis.fail(error);
      }
    }, 2000); // Simulate 2-second processing time

    res.json({
      success: true,
      message: `${type} analysis started`,
      analysisId: analysis.id,
      data: analysis.toJSON()
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to start analysis',
      error: error.message
    });
  }
});

// Stop analysis
router.post('/stop', (req, res) => {
  const { analysisId } = req.body;
  
  if (!analysisId) {
    return res.status(400).json({
      success: false,
      message: 'analysisId is required'
    });
  }

  const analysis = activeAnalyses.get(analysisId);
  
  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: 'Analysis session not found'
    });
  }

  activeAnalyses.delete(analysisId);
  
  res.json({
    success: true,
    message: 'Analysis stopped',
    data: analysis.toJSON()
  });
});

// Get analysis status
router.get('/status/:id', (req, res) => {
  const analysis = activeAnalyses.get(req.params.id);
  
  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: 'Analysis session not found'
    });
  }

  res.json({
    success: true,
    data: analysis.toJSON()
  });
});

// Get all active analyses
router.get('/active', (req, res) => {
  const active = Array.from(activeAnalyses.values())
    .filter(a => a.status === 'processing')
    .map(a => a.toJSON());

  res.json({
    success: true,
    count: active.length,
    data: active
  });
});

// Get analysis history
router.get('/history', (req, res) => {
  const { type, limit = 50 } = req.query;
  
  // In a real app, this would come from a database
  const history = Array.from(activeAnalyses.values())
    .filter(a => !type || a.type === type)
    .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
    .slice(0, parseInt(limit))
    .map(a => a.toJSON());

  res.json({
    success: true,
    count: history.length,
    data: history
  });
});

// Batch analysis for multiple patients
router.post('/batch', async (req, res) => {
  try {
    const { patients, analysisType } = req.body;
    
    if (!patients || !Array.isArray(patients)) {
      return res.status(400).json({
        success: false,
        message: 'Patients array is required'
      });
    }

    const results = [];
    
    for (const patientId of patients) {
      const analysis = new Analysis({
        type: analysisType || 'fusion',
        patientId
      });

      analysis.start();
      activeAnalyses.set(analysis.id, analysis);

      // Simulate processing
      setTimeout(async () => {
        try {
          const output = await aiService.predictBehavior({});
          analysis.complete(output);
          console.log(`Batch analysis completed for patient ${patientId}`);
        } catch (error) {
          analysis.fail(error);
        }
      }, Math.random() * 3000 + 1000); // Random delay between 1-4 seconds

      results.push({
        patientId,
        analysisId: analysis.id,
        status: 'started'
      });
    }

    res.json({
      success: true,
      message: `Started batch analysis for ${patients.length} patients`,
      data: results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to start batch analysis',
      error: error.message
    });
  }
});

// Get analysis statistics
router.get('/statistics', (req, res) => {
  const allAnalyses = Array.from(activeAnalyses.values());
  
  const stats = {
    total: allAnalyses.length,
    byType: {
      video: allAnalyses.filter(a => a.type === 'video').length,
      audio: allAnalyses.filter(a => a.type === 'audio').length,
      fusion: allAnalyses.filter(a => a.type === 'fusion').length
    },
    byStatus: {
      idle: allAnalyses.filter(a => a.status === 'idle').length,
      processing: allAnalyses.filter(a => a.status === 'processing').length,
      completed: allAnalyses.filter(a => a.status === 'completed').length,
      error: allAnalyses.filter(a => a.status === 'error').length
    },
    averageDuration: allAnalyses
      .filter(a => a.duration)
      .reduce((sum, a) => sum + a.duration, 0) / 
      allAnalyses.filter(a => a.duration).length || 0,
    successRate: allAnalyses.length > 0 
      ? (allAnalyses.filter(a => a.status === 'completed').length / allAnalyses.length) * 100
      : 0
  };

  res.json({
    success: true,
    data: stats,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;