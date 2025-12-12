const { v4: uuidv4 } = require('uuid');

class Alert {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.type = data.type || 'behavior'; // behavior, system, emergency
    this.severity = data.severity || 'medium'; // low, medium, high, critical
    this.patientId = data.patientId;
    this.patientName = data.patientName;
    this.room = data.room;
    this.message = data.message;
    this.details = data.details || {};
    this.timestamp = data.timestamp || new Date().toISOString();
    this.acknowledged = data.acknowledged || false;
    this.acknowledgedBy = data.acknowledgedBy;
    this.acknowledgedAt = data.acknowledgedAt;
    this.resolved = data.resolved || false;
    this.resolvedAt = data.resolvedAt;
    this.resolvedBy = data.resolvedBy;
  }

  acknowledge(user) {
    this.acknowledged = true;
    this.acknowledgedBy = user;
    this.acknowledgedAt = new Date().toISOString();
    return this;
  }

  resolve(user) {
    this.resolved = true;
    this.resolvedBy = user;
    this.resolvedAt = new Date().toISOString();
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      severity: this.severity,
      patientId: this.patientId,
      patientName: this.patientName,
      room: this.room,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp,
      acknowledged: this.acknowledged,
      acknowledgedBy: this.acknowledgedBy,
      acknowledgedAt: this.acknowledgedAt,
      resolved: this.resolved,
      resolvedAt: this.resolvedAt,
      resolvedBy: this.resolvedBy,
      duration: this.resolvedAt 
        ? (new Date(this.resolvedAt) - new Date(this.timestamp)) / 1000
        : (Date.now() - new Date(this.timestamp)) / 1000
    };
  }

  static createCriticalAlert(patient) {
    return new Alert({
      type: 'behavior',
      severity: 'critical',
      patientId: patient.id,
      patientName: patient.name,
      room: patient.room,
      message: `Aggressive behavior detected - raised voice and threatening gestures`,
      details: {
        riskScore: patient.riskScore,
        status: patient.status,
        previousStatus: patient.history[patient.history.length - 2]?.status || 'unknown'
      }
    });
  }

  static createMock() {
    const types = ['behavior', 'system', 'emergency'];
    const severities = ['low', 'medium', 'high', 'critical'];
    const patients = [
      { id: '1', name: 'Emily K.', room: '108' },
      { id: '2', name: 'Mike R.', room: '105' },
      { id: '3', name: 'Sarah M.', room: '102' }
    ];
    
    const patient = patients[Math.floor(Math.random() * patients.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    
    const messages = {
      behavior: [
        'Unusual movement pattern detected',
        'Elevated stress indicators',
        'Verbal aggression detected',
        'Physical agitation observed'
      ],
      system: [
        'Camera connection lost',
        'Audio stream degraded',
        'Storage capacity warning',
        'Network latency detected'
      ],
      emergency: [
        'Fall detected',
        'Medical emergency button pressed',
        'Vital signs critical',
        'No movement detected for 30 minutes'
      ]
    };
    
    return new Alert({
      type,
      severity,
      patientId: patient.id,
      patientName: patient.name,
      room: patient.room,
      message: messages[type][Math.floor(Math.random() * messages[type].length)],
      details: {
        riskScore: Math.floor(Math.random() * 100),
        confidence: Math.floor(Math.random() * 30) + 70
      },
      acknowledged: Math.random() > 0.7,
      resolved: Math.random() > 0.8
    });
  }
}

module.exports = Alert;