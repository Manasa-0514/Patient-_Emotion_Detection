const { v4: uuidv4 } = require('uuid');

class Patient {
  constructor(data = {}) {
    this.id = data.id || uuidv4();
    this.name = data.name || '';
    this.room = data.room || '';
    this.riskScore = data.riskScore || 0;
    this.status = data.status || 'calm';
    this.emotions = data.emotions || {
      neutral: 0,
      happy: 0,
      sad: 0,
      angry: 0,
      fear: 0,
      surprise: 0
    };
    this.videoRisk = data.videoRisk || 0;
    this.audioRisk = data.audioRisk || 0;
    this.fusedRisk = data.fusedRisk || 0;
    this.fusionConfidence = data.fusionConfidence || 0;
    this.lastUpdate = data.lastUpdate || new Date().toISOString();
    this.createdAt = data.createdAt || new Date().toISOString();
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.history = data.history || [];
  }

  updateRiskScore(newScore) {
    this.history.push({
      riskScore: this.riskScore,
      status: this.status,
      timestamp: this.lastUpdate
    });
    
    this.riskScore = newScore;
    this.lastUpdate = new Date().toISOString();
    
    // Update status based on risk score
    if (newScore < 30) {
      this.status = 'calm';
    } else if (newScore < 50) {
      this.status = 'anxious';
    } else if (newScore < 70) {
      this.status = 'agitated';
    } else {
      this.status = 'aggressive';
    }
    
    return this;
  }

  updateEmotions(emotions) {
    this.emotions = { ...this.emotions, ...emotions };
    this.lastUpdate = new Date().toISOString();
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      room: this.room,
      riskScore: this.riskScore,
      status: this.status,
      emotions: this.emotions,
      videoRisk: this.videoRisk,
      audioRisk: this.audioRisk,
      fusedRisk: this.fusedRisk,
      fusionConfidence: this.fusionConfidence,
      lastUpdate: this.lastUpdate,
      createdAt: this.createdAt,
      isActive: this.isActive,
      history: this.history.slice(-10) // Last 10 entries
    };
  }

  static createMock() {
    const names = ['Emily K.', 'Mike R.', 'Sarah M.', 'John D.', 'David L.', 'Lisa T.'];
    const rooms = ['101', '102', '105', '108', '110', '112'];
    const statuses = ['calm', 'anxious', 'agitated', 'aggressive'];
    
    const name = names[Math.floor(Math.random() * names.length)];
    const room = rooms[Math.floor(Math.random() * rooms.length)];
    const riskScore = Math.floor(Math.random() * 100);
    
    // Generate random emotion distribution
    const emotions = {
      neutral: Math.floor(Math.random() * 80) + 20,
      happy: Math.floor(Math.random() * 30),
      sad: Math.floor(Math.random() * 20),
      angry: Math.floor(Math.random() * 15),
      fear: Math.floor(Math.random() * 10),
      surprise: Math.floor(Math.random() * 5)
    };
    
    // Normalize to 100%
    const total = Object.values(emotions).reduce((a, b) => a + b, 0);
    Object.keys(emotions).forEach(key => {
      emotions[key] = Math.round((emotions[key] / total) * 100);
    });
    
    // Determine status based on risk
    let status;
    if (riskScore < 30) status = 'calm';
    else if (riskScore < 50) status = 'anxious';
    else if (riskScore < 70) status = 'agitated';
    else status = 'aggressive';
    
    return new Patient({
      name,
      room: `Room ${room}`,
      riskScore,
      status,
      emotions,
      videoRisk: Math.floor(Math.random() * 50),
      audioRisk: Math.floor(Math.random() * 50),
      fusedRisk: Math.floor((Math.random() * 30) + 20),
      fusionConfidence: Math.floor(Math.random() * 30) + 70
    });
  }
}

module.exports = Patient;