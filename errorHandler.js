const errorHandler = (err, req, res, next) => {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date().toISOString()
  });

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Specific error types
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation Error',
      details: err.details || err.message
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      error: 'Authentication Error',
      message: 'Invalid or expired token'
    });
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      error: 'File too large',
      message: 'File size exceeds the limit'
    });
  }

  // Database errors
  if (err.name === 'MongoError' || err.name === 'SequelizeError') {
    return res.status(500).json({
      success: false,
      error: 'Database Error',
      message: 'A database error occurred'
    });
  }

  // Rate limit error
  if (err.statusCode === 429) {
    return res.status(429).json({
      success: false,
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter: err.retryAfter
    });
  }

  // General error response
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// 404 handler
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    message: `Cannot ${req.method} ${req.url}`,
    availableEndpoints: {
      patients: ['GET /api/patients', 'GET /api/patients/:id', 'POST /api/patients'],
      analysis: ['POST /api/analysis/start', 'GET /api/analysis/active'],
      alerts: ['GET /api/alerts', 'POST /api/alerts/:id/acknowledge'],
      statistics: ['GET /api/statistics', 'GET /api/statistics/trends'],
      health: ['GET /api/health']
    }
  });
};

module.exports = { errorHandler, notFoundHandler };