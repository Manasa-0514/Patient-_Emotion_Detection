const WebSocket = require('ws');
const aiService = require('./aiService');
const dataGenerator = require('./dataGenerator');

class WebSocketService {
  constructor() {
    this.wss = null;
    this.clients = new Map();
    this.intervalIds = new Map();
  }

  initialize(wss) {
    this.wss = wss;
    
    wss.on('connection', (ws, req) => {
      const clientId = this.generateClientId();
      this.clients.set(clientId, ws);
      
      console.log(`🔗 New WebSocket connection: ${clientId} (Total: ${this.clients.size})`);
      
      // Send initial data
      this.sendInitialData(ws, clientId);
      
      // Start periodic updates for this client
      this.startClientUpdates(clientId);
      
      // Handle messages from client
      ws.on('message', (data) => {
        this.handleMessage(clientId, data);
      });
      
      // Handle connection close
      ws.on('close', () => {
        this.handleDisconnect(clientId);
      });
      
      // Handle errors
      ws.on('error', (error) => {
        console.error(`WebSocket error for ${clientId}:`, error);
        this.handleDisconnect(clientId);
      });
    });
    
    console.log('✅ WebSocket server initialized');
  }

  generateClientId() {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  sendInitialData(ws, clientId) {
    const initialData = {
      type: 'INITIAL_DATA',
      data: {
        patients: dataGenerator.generateMockPatients(6),
        alerts: dataGenerator.generateMockAlerts(3).filter(a => !a.acknowledged),
        statistics: dataGenerator.generateStatistics(),
        timestamp: new Date().toISOString(),
        clientId
      }
    };
    
    ws.send(JSON.stringify(initialData));
  }

  startClientUpdates(clientId) {
    // Patient updates every 5 seconds
    const patientInterval = setInterval(() => {
      this.broadcastPatientUpdates(clientId);
    }, 5000);
    
    // Alert updates every 10 seconds
    const alertInterval = setInterval(() => {
      this.broadcastAlertUpdates(clientId);
    }, 10000);
    
    // Statistics updates every 30 seconds
    const statsInterval = setInterval(() => {
      this.broadcastStatistics(clientId);
    }, 30000);
    
    // Behavior trends every minute
    const trendsInterval = setInterval(() => {
      this.broadcastTrends(clientId);
    }, 60000);
    
    this.intervalIds.set(clientId, {
      patientInterval,
      alertInterval,
      statsInterval,
      trendsInterval
    });
  }

  broadcastPatientUpdates(clientId) {
    const ws = this.clients.get(clientId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    const update = {
      type: 'PATIENT_UPDATE',
      data: dataGenerator.generatePatientUpdate(),
      timestamp: new Date().toISOString()
    };
    
    ws.send(JSON.stringify(update));
  }

  broadcastAlertUpdates(clientId) {
    const ws = this.clients.get(clientId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    // 10% chance to generate a new alert
    if (Math.random() > 0.9) {
      const alert = dataGenerator.generateMockAlert();
      const update = {
        type: 'ALERT_CREATED',
        data: alert,
        timestamp: new Date().toISOString()
      };
      
      ws.send(JSON.stringify(update));
    }
  }

  broadcastStatistics(clientId) {
    const ws = this.clients.get(clientId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    const stats = {
      type: 'STATISTICS_UPDATE',
      data: dataGenerator.generateStatistics(),
      timestamp: new Date().toISOString()
    };
    
    ws.send(JSON.stringify(stats));
  }

  broadcastTrends(clientId) {
    const ws = this.clients.get(clientId);
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    
    const trends = {
      type: 'TRENDS_UPDATE',
      data: dataGenerator.generateBehaviorTrends(24, 60),
      timestamp: new Date().toISOString()
    };
    
    ws.send(JSON.stringify(trends));
  }

  handleMessage(clientId, data) {
    try {
      const message = JSON.parse(data);
      const ws = this.clients.get(clientId);
      
      console.log(`📨 Message from ${clientId}:`, message.type);
      
      switch (message.type) {
        case 'SUBSCRIBE_PATIENT':
          this.handlePatientSubscription(clientId, message.patientId);
          break;
          
        case 'UNSUBSCRIBE_PATIENT':
          this.handlePatientUnsubscription(clientId, message.patientId);
          break;
          
        case 'ACKNOWLEDGE_ALERT':
          this.handleAlertAcknowledgment(clientId, message.alertId);
          break;
          
        case 'START_ANALYSIS':
          this.handleAnalysisStart(clientId, message);
          break;
          
        case 'HEARTBEAT':
          // Just acknowledge the heartbeat
          ws.send(JSON.stringify({
            type: 'HEARTBEAT_ACK',
            timestamp: new Date().toISOString()
          }));
          break;
          
        default:
          console.log(`Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  }

  handlePatientSubscription(clientId, patientId) {
    const ws = this.clients.get(clientId);
    if (!ws) return;
    
    // Start sending more frequent updates for this patient
    const interval = setInterval(() => {
      const detailedUpdate = {
        type: 'PATIENT_DETAILED_UPDATE',
        data: dataGenerator.generateDetailedPatientUpdate(patientId),
        timestamp: new Date().toISOString()
      };
      
      ws.send(JSON.stringify(detailedUpdate));
    }, 2000); // Every 2 seconds for subscribed patients
    
    // Store the interval for cleanup
    const intervals = this.intervalIds.get(clientId) || {};
    intervals[`patient_${patientId}`] = interval;
    this.intervalIds.set(clientId, intervals);
    
    // Send subscription confirmation
    ws.send(JSON.stringify({
      type: 'SUBSCRIPTION_CONFIRMED',
      patientId,
      timestamp: new Date().toISOString()
    }));
  }

  handlePatientUnsubscription(clientId, patientId) {
    const intervals = this.intervalIds.get(clientId);
    if (intervals && intervals[`patient_${patientId}`]) {
      clearInterval(intervals[`patient_${patientId}`]);
      delete intervals[`patient_${patientId}`];
    }
    
    const ws = this.clients.get(clientId);
    if (ws) {
      ws.send(JSON.stringify({
        type: 'UNSUBSCRIBE_CONFIRMED',
        patientId,
        timestamp: new Date().toISOString()
      }));
    }
  }

  handleAlertAcknowledgment(clientId, alertId) {
    // In a real app, you would update the alert in the database
    const ws = this.clients.get(clientId);
    if (ws) {
      ws.send(JSON.stringify({
        type: 'ALERT_ACKNOWLEDGED',
        alertId,
        timestamp: new Date().toISOString()
      }));
      
      // Broadcast to all clients that alert was acknowledged
      this.broadcastToAll({
        type: 'ALERT_UPDATED',
        data: { id: alertId, acknowledged: true },
        timestamp: new Date().toISOString()
      }, clientId);
    }
  }

  handleAnalysisStart(clientId, message) {
    const ws = this.clients.get(clientId);
    if (!ws) return;
    
    // Send analysis started confirmation
    ws.send(JSON.stringify({
      type: 'ANALYSIS_STARTED',
      analysisId: message.analysisId || `analysis_${Date.now()}`,
      timestamp: new Date().toISOString()
    }));
    
    // Simulate analysis completion after delay
    setTimeout(() => {
      const analysisResult = {
        type: 'ANALYSIS_COMPLETED',
        data: {
          analysisId: message.analysisId,
          result: aiService.predictBehavior(message.data || {}),
          timestamp: new Date().toISOString()
        }
      };
      
      ws.send(JSON.stringify(analysisResult));
    }, 3000);
  }

  handleDisconnect(clientId) {
    console.log(`🔌 WebSocket disconnected: ${clientId}`);
    
    // Clear all intervals for this client
    const intervals = this.intervalIds.get(clientId);
    if (intervals) {
      Object.values(intervals).forEach(interval => clearInterval(interval));
      this.intervalIds.delete(clientId);
    }
    
    // Remove client from map
    this.clients.delete(clientId);
    
    console.log(`📊 Active connections: ${this.clients.size}`);
  }

  broadcastToAll(message, excludeClientId = null) {
    this.clients.forEach((ws, clientId) => {
      if (clientId !== excludeClientId && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    });
  }

  getClientCount() {
    return this.clients.size;
  }

  broadcastCriticalAlert(alert) {
    const message = {
      type: 'CRITICAL_ALERT',
      data: alert,
      timestamp: new Date().toISOString()
    };
    
    this.broadcastToAll(message);
  }
}

module.exports = new WebSocketService();