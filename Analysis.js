class Analysis {
  constructor(data = {}) {
    this.id = data.id || Date.now().toString();
    this.type = data.type; // 'video', 'audio', 'fusion'
    this.status = data.status || 'idle'; // 'idle', 'processing', 'completed', 'error'
    this.patientId = data.patientId;
    this.input = data.input || {};
    this.output = data.output || {};
    this.confidence = data.confidence || 0;
    this.riskScore = data.riskScore || 0;
    this.startTime = data.startTime || new Date().toISOString();
    this.endTime = data.endTime;
    this.duration = data.duration;
    this.error = data.error;
  }

  start() {
    this.status = 'processing';
    this.startTime = new Date().toISOString();
    return this;
  }

  complete(output) {
    this.status = 'completed';
    this.output = output;
    this.endTime = new Date().toISOString();
    this.duration = new Date(this.endTime) - new Date(this.startTime);
    return this;
  }

  fail(error) {
    this.status = 'error';
    this.error = error.message || error;
    this.endTime = new Date().toISOString();
    return this;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      status: this.status,
      patientId: this.patientId,
      confidence: this.confidence,
      riskScore: this.riskScore,
      startTime: this.startTime,
      endTime: this.endTime,
      duration: this.duration,
      error: this.error,
      output: this.output
    };
  }
}

module.exports = Analysis;