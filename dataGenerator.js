const { v4: uuidv4 } = require('uuid');
const Patient = require('../models/Patient');
const Alert = require('../models/Alert');

class DataGenerator {
  constructor() {
    this.patientNames = [
      'Emily K.', 'Mike R.', 'Sarah M.', 
      'John D.', 'David L.', 'Lisa T.',
      'Robert J.', 'Maria G.', 'James B.',
      'Patricia W.', 'Michael S.', 'Jennifer L.'
    ];
    
    this.rooms = ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112'];
    this.statuses = ['calm', 'anxious', 'agitated', 'aggressive'];
  }

  // Generate mock patients
  generateMockPatients(count = 6) {
    const patients = [];
    
    for (let i = 0; i < count; i++) {
      const name = this.patientNames[i % this.patientNames.length];
      const room = `Room ${this.rooms[i % this.rooms.length]}`;
      
      // Generate realistic risk scores with some variation
      let riskScore;
      if (i === 0) riskScore = 74; // Emily K. - high risk
      else if (i === 1) riskScore = 49; // Mike R. - medium risk
      else if (i === 2) riskScore = 42; // Sarah M. - medium risk
      else riskScore = Math.floor(Math.random() * 100);
      
      // Generate emotion distribution
      const emotions = this.generateEmotionDistribution(riskScore);
      
      // Determine status based on risk
      let status;
      if (riskScore < 30) status = 'calm';
      else if (riskScore < 50) status = 'anxious';
      else if (riskScore < 70) status = 'agitated';
      else status = 'aggressive';
      
      // Generate risk metrics
      const videoRisk = Math.floor(Math.random() * 50);
      const audioRisk = Math.floor(Math.random() * 50);
      const fusedRisk = Math.floor(videoRisk * 0.6 + audioRisk * 0.4);
      
      const patient = new Patient({
        id: `patient_${i + 1}`,
        name,
        room,
        riskScore,
        status,
        emotions,
        videoRisk,
        audioRisk,
        fusedRisk,
        fusionConfidence: 85 + Math.floor(Math.random() * 15),
        lastUpdate: new Date().toISOString(),
        history: this.generatePatientHistory(riskScore)
      });
      
      patients.push(patient.toJSON());
    }
    
    return patients;
  }

  // Generate emotion distribution based on risk score
  generateEmotionDistribution(riskScore) {
    const emotions = {
      neutral: 0,
      happy: 0,
      sad: 0,
      angry: 0,
      fear: 0,
      surprise: 0
    };
    
    // Base distribution varies with risk
    if (riskScore < 30) {
      // Calm patients: mostly neutral/happy
      emotions.neutral = 60 + Math.random() * 30;
      emotions.happy = 20 + Math.random() * 20;
      emotions.sad = Math.random() * 10;
      emotions.angry = Math.random() * 5;
      emotions.fear = Math.random() * 5;
      emotions.surprise = Math.random() * 5;
    } else if (riskScore < 50) {
      // Anxious patients: more negative emotions
      emotions.neutral = 40 + Math.random() * 30;
      emotions.happy = Math.random() * 15;
      emotions.sad = 15 + Math.random() * 15;
      emotions.angry = 10 + Math.random() * 10;
      emotions.fear = 15 + Math.random() * 15;
      emotions.surprise = Math.random() * 10;
    } else if (riskScore < 70) {
      // Agitated patients: high negative emotions
      emotions.neutral = 30 + Math.random() * 20;
      emotions.happy = Math.random() * 10;
      emotions.sad = 15 + Math.random() * 15;
      emotions.angry = 25 + Math.random() * 20;
      emotions.fear = 15 + Math.random() * 15;
      emotions.surprise = Math.random() * 10;
    } else {
      // Aggressive patients: very high anger
      emotions.neutral = 20 + Math.random() * 20;
      emotions.happy = Math.random() * 5;
      emotions.sad = 10 + Math.random() * 10;
      emotions.angry = 40 + Math.random() * 30;
      emotions.fear = 15 + Math.random() * 15;
      emotions.surprise = Math.random() * 10;
    }
    
    // Normalize to 100%
    const total = Object.values(emotions).reduce((a, b) => a + b, 0);
    Object.keys(emotions).forEach(key => {
      emotions[key] = Math.round((emotions[key] / total) * 100);
    });
    
    // Adjust to ensure total is 100
    const currentTotal = Object.values(emotions).reduce((a, b) => a + b, 0);
    if (currentTotal !== 100) {
      emotions.neutral += (100 - currentTotal);
    }
    
    return emotions;
  }

  // Generate patient history
  generatePatientHistory(currentRisk) {
    const history = [];
    const now = new Date();
    
    for (let i = 0; i < 10; i++) {
      const time = new Date(now.getTime() - i * 30 * 60 * 1000); // Every 30 minutes
      const riskVariation = Math.random() * 20 - 10; // +/- 10
      const riskScore = Math.max(0, Math.min(100, currentRisk + riskVariation));
      
      let status;
      if (riskScore < 30) status = 'calm';
      else if (riskScore < 50) status = 'anxious';
      else if (riskScore < 70) status = 'agitated';
      else status = 'aggressive';
      
      history.push({
        riskScore: Math.round(riskScore),
        status,
        timestamp: time.toISOString()
      });
    }
    
    return history.reverse();
  }

  // Generate mock alerts
  generateMockAlerts(count = 5) {
    const alerts = [];
    const patients = this.generateMockPatients(3);
    
    // Create some critical alerts
    alerts.push(new Alert({
      type: 'behavior',
      severity: 'critical',
      patientId: patients[0].id,
      patientName: patients[0].name,
      room: patients[0].room,
      message: 'Aggressive behavior detected - raised voice and threatening gestures',
      details: {
        riskScore: patients[0].riskScore,
        previousStatus: 'agitated',
        confidence: 92
      },
      timestamp: new Date().toISOString()
    }));
    
    // Create additional alerts
    for (let i = 1; i < count; i++) {
      const patient = patients[i % patients.length];
      const severities = ['low', 'medium', 'high'];
      const severity = severities[Math.floor(Math.random() * severities.length)];
      
      const messages = {
        low: ['Minor agitation detected', 'Slight increase in movement'],
        medium: ['Elevated stress indicators', 'Verbal discomfort detected'],
        high: ['Physical agitation observed', 'Significant behavioral change']
      };
      
      alerts.push(new Alert({
        type: 'behavior',
        severity,
        patientId: patient.id,
        patientName: patient.name,
        room: patient.room,
        message: messages[severity][Math.floor(Math.random() * messages[severity].length)],
        details: {
          riskScore: patient.riskScore,
          confidence: 70 + Math.floor(Math.random() * 30)
        },
        acknowledged: Math.random() > 0.5,
        resolved: Math.random() > 0.7,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString() // Within last hour
      }));
    }
    
    return alerts.map(a => a.toJSON());
  }

  // Generate a single mock alert
  generateMockAlert() {
    const patients = this.generateMockPatients(1);
    const patient = patients[0];
    const severities = ['low', 'medium', 'high', 'critical'];
    const severity = severities[Math.floor(Math.random() * severities.length)];
    
    const messages = {
      low: ['Minor behavioral change detected'],
      medium: ['Moderate agitation observed'],
      high: ['Significant behavioral escalation'],
      critical: ['Critical aggressive behavior detected']
    };
    
    return new Alert({
      type: 'behavior',
      severity,
      patientId: patient.id,
      patientName: patient.name,
      room: patient.room,
      message: messages[severity][0],
      details: {
        riskScore: patient.riskScore,
        confidence: 80 + Math.floor(Math.random() * 20)
      }
    }).toJSON();
  }

  // Generate patient update for real-time
  generatePatientUpdate() {
    const patients = this.generateMockPatients(1);
    const patient = patients[0];
    
    // Add some variation
    const variation = Math.random() * 10 - 5; // +/- 5
    patient.riskScore = Math.max(0, Math.min(100, patient.riskScore + variation));
    
    // Update status if needed
    if (patient.riskScore < 30) patient.status = 'calm';
    else if (patient.riskScore < 50) patient.status = 'anxious';
    else if (patient.riskScore < 70) patient.status = 'agitated';
    else patient.status = 'aggressive';
    
    patient.lastUpdate = new Date().toISOString();
    
    return patient;
  }

  // Generate detailed patient update
  generateDetailedPatientUpdate(patientId) {
    const patient = this.generateMockPatients(1)[0];
    patient.id = patientId;
    
    // Add detailed metrics
    patient.metrics = {
      heartRate: 60 + Math.floor(Math.random() * 40),
      movement: Math.floor(Math.random() * 100),
      vocalActivity: Math.floor(Math.random() * 100),
      socialInteraction: Math.floor(Math.random() * 100)
    };
    
    patient.timestamp = new Date().toISOString();
    
    return patient;
  }

  // Generate statistics
  generateStatistics() {
    const totalPatients = 6;
    const activePatients = 6;
    
    // Generate risk distribution
    const riskDistribution = {
      low: Math.floor(Math.random() * 3) + 1, // 0-30
      moderate: Math.floor(Math.random() * 3) + 1, // 31-60
      high: Math.floor(Math.random() * 2) + 1, // 61-80
      critical: Math.floor(Math.random() * 2) // 81-100
    };
    
    // Generate status distribution
    const statusDistribution = {
      calm: Math.floor(Math.random() * 3) + 1,
      anxious: Math.floor(Math.random() * 2) + 1,
      agitated: Math.floor(Math.random() * 2),
      aggressive: Math.floor(Math.random() * 2)
    };
    
    // Calculate averages
    const avgRiskScore = Math.floor(
      (riskDistribution.low * 15 + 
       riskDistribution.moderate * 45 + 
       riskDistribution.high * 70 + 
       riskDistribution.critical * 90) / totalPatients
    );
    
    const avgResponseTime = Math.floor(Math.random() * 300) + 60; // 1-5 minutes
    
    return {
      totalPatients,
      activePatients,
      riskDistribution,
      statusDistribution,
      avgRiskScore,
      avgResponseTime,
      alertsToday: Math.floor(Math.random() * 10) + 5,
      falsePositiveRate: (Math.random() * 0.1).toFixed(2), // 0-10%
      systemUptime: '99.8%',
      lastUpdated: new Date().toISOString()
    };
  }

  // Generate behavior trends
  generateBehaviorTrends(hours = 24, interval = 60) {
    const trends = [];
    const now = new Date();
    
    for (let i = 0; i < hours; i++) {
      const timePoint = new Date(now.getTime() - (hours - i - 1) * 60 * 60 * 1000);
      const hour = timePoint.getHours();
      
      // Simulate circadian rhythm with noise
      const baseCalm = 60 + 20 * Math.sin((hour - 6) * Math.PI / 12);
      const baseAnxious = 20 - 10 * Math.sin((hour - 6) * Math.PI / 12);
      const baseAgitated = 15 + 5 * Math.sin((hour - 6) * Math.PI / 12);
      const baseAggressive = 5 + 2 * Math.sin((hour - 6) * Math.PI / 12);
      
      const noise = () => (Math.random() * 2 - 1) * 10;
      
      trends.push({
        timestamp: timePoint.toISOString(),
        time: `${hour.toString().padStart(2, '0')}:00`,
        calm: Math.max(0, Math.min(100, Math.round(baseCalm + noise()))),
        anxious: Math.max(0, Math.min(100, Math.round(baseAnxious + noise()))),
        agitated: Math.max(0, Math.min(100, Math.round(baseAgitated + noise()))),
        aggressive: Math.max(0, Math.min(100, Math.round(baseAggressive + noise())))
      });
    }
    
    return trends;
  }

  // Generate risk distribution
  generateRiskDistribution() {
    return {
      '0-30': Math.floor(Math.random() * 3) + 1,
      '31-60': Math.floor(Math.random() * 3) + 1,
      '61-80': Math.floor(Math.random() * 2) + 1,
      '81-100': Math.floor(Math.random() * 2)
    };
  }

  // Generate emotion statistics
  generateEmotionStats(patientId = null) {
    if (patientId) {
      // Return stats for specific patient
      const patient = this.generateMockPatients(1)[0];
      return {
        patientId,
        emotions: patient.emotions,
        dominantEmotion: Object.entries(patient.emotions)
          .reduce((a, b) => a[1] > b[1] ? a : b)[0],
        emotionalStability: Math.floor(Math.random() * 100),
        lastAnalysis: new Date().toISOString()
      };
    }
    
    // Return aggregated stats
    return {
      averageEmotions: {
        neutral: 55,
        happy: 15,
        sad: 12,
        angry: 10,
        fear: 5,
        surprise: 3
      },
      emotionVolatility: Math.floor(Math.random() * 30) + 20,
      mostCommonEmotion: 'neutral',
      leastCommonEmotion: 'surprise',
      timestamp: new Date().toISOString()
    };
  }

  // Generate hourly statistics
  generateHourlyStats(hours = 24) {
    const stats = [];
    const now = new Date();
    
    for (let i = 0; i < hours; i++) {
      const hourStart = new Date(now.getTime() - (hours - i - 1) * 60 * 60 * 1000);
      const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
      
      stats.push({
        hour: hourStart.getHours(),
        startTime: hourStart.toISOString(),
        endTime: hourEnd.toISOString(),
        alerts: Math.floor(Math.random() * 5),
        highRiskEvents: Math.floor(Math.random() * 3),
        avgRiskScore: Math.floor(Math.random() * 30) + 40,
        analysisCount: Math.floor(Math.random() * 20) + 10,
        systemLoad: (Math.random() * 0.5 + 0.3).toFixed(2) // 30-80%
      });
    }
    
    return stats;
  }

  // Generate comparison statistics
  generateComparisonStats() {
    const current = this.generateStatistics();
    const yesterday = { ...current };
    const lastWeek = { ...current };
    
    // Add some variation
    yesterday.avgRiskScore = Math.max(0, current.avgRiskScore + Math.floor(Math.random() * 10 - 5));
    yesterday.alertsToday = Math.max(0, current.alertsToday + Math.floor(Math.random() * 5 - 2));
    
    lastWeek.avgRiskScore = Math.max(0, current.avgRiskScore + Math.floor(Math.random() * 20 - 10));
    lastWeek.alertsToday = Math.max(0, current.alertsToday + Math.floor(Math.random() * 10 - 5));
    
    return {
      current,
      yesterday: {
        ...yesterday,
        change: {
          avgRiskScore: yesterday.avgRiskScore - current.avgRiskScore,
          alertsToday: yesterday.alertsToday - current.alertsToday
        }
      },
      lastWeek: {
        ...lastWeek,
        change: {
          avgRiskScore: lastWeek.avgRiskScore - current.avgRiskScore,
          alertsToday: lastWeek.alertsToday - current.alertsToday
        }
      },
      timestamp: new Date().toISOString()
    };
  }

  // Generate accuracy statistics
  generateAccuracyStats() {
    return {
      overallAccuracy: 91.2,
      byModality: {
        video: 87.5,
        audio: 82.3,
        fusion: 91.2
      },
      byBehavior: {
        calm: 95.1,
        anxious: 88.7,
        agitated: 85.3,
        aggressive: 89.9
      },
      falsePositives: 4.8,
      falseNegatives: 2.1,
      precision: 0.92,
      recall: 0.91,
      f1Score: 0.915,
      lastCalibration: '2023-10-15',
      modelVersion: '1.2.0'
    };
  }

  // Generate performance metrics
  generatePerformanceMetrics() {
    return {
      system: {
        uptime: '99.8%',
        responseTime: '85ms',
        cpuUsage: (Math.random() * 30 + 20).toFixed(1) + '%',
        memoryUsage: (Math.random() * 20 + 40).toFixed(1) + '%',
        diskUsage: (Math.random() * 20 + 50).toFixed(1) + '%'
      },
      ai: {
        inferenceTime: '120ms',
        modelLoadTime: '850ms',
        batchProcessingRate: '45 fps',
        gpuUtilization: (Math.random() * 40 + 30).toFixed(1) + '%'
      },
      network: {
        latency: '28ms',
        bandwidth: '850 Mbps',
        packetLoss: '0.02%',
        connections: Math.floor(Math.random() * 50) + 100
      },
      database: {
        queryTime: '12ms',
        connectionPool: '85/100',
        cacheHitRate: '94.2%',
        replicationLag: '0.8s'
      },
      timestamp: new Date().toISOString()
    };
  }

  // Generate patient-specific statistics
  generatePatientStats(patientId, days = 7) {
    const stats = {
      patientId,
      period: `${days} days`,
      riskTrend: [],
      behaviorPatterns: [],
      interventions: [],
      overallStats: {}
    };
    
    // Generate risk trend
    for (let i = 0; i < days; i++) {
      stats.riskTrend.push({
        date: new Date(Date.now() - (days - i - 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        avgRisk: Math.floor(Math.random() * 30) + 40,
        minRisk: Math.floor(Math.random() * 20) + 30,
        maxRisk: Math.floor(Math.random() * 30) + 60,
        alerts: Math.floor(Math.random() * 5)
      });
    }
    
    // Generate behavior patterns
    const patterns = ['morning_agitation', 'afternoon_calm', 'evening_anxiety', 'night_restlessness'];
    stats.behaviorPatterns = patterns.slice(0, Math.floor(Math.random() * patterns.length) + 1);
    
    // Generate interventions
    const interventions = [
      'medication_adjustment',
      'therapy_session',
      'environment_change',
      'staff_check_in'
    ];
    
    for (let i = 0; i < Math.floor(Math.random() * 3) + 1; i++) {
      stats.interventions.push({
        type: interventions[Math.floor(Math.random() * interventions.length)],
        date: new Date(Date.now() - Math.random() * days * 24 * 60 * 60 * 1000).toISOString(),
        effectiveness: Math.floor(Math.random() * 50) + 50
      });
    }
    
    // Generate overall stats
    stats.overallStats = {
      avgDailyRisk: Math.floor(Math.random() * 30) + 40,
      riskVolatility: Math.floor(Math.random() * 30) + 20,
      mostCommonStatus: ['calm', 'anxious', 'agitated', 'aggressive'][Math.floor(Math.random() * 4)],
      improvement: Math.random() > 0.5 ? Math.floor(Math.random() * 20) : -Math.floor(Math.random() * 10),
      careLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)]
    };
    
    stats.timestamp = new Date().toISOString();
    
    return stats;
  }

  // Generate real-time metrics
  generateRealtimeMetrics() {
    return {
      patientsMonitored: 6,
      activeAnalyses: Math.floor(Math.random() * 5),
      alertsActive: Math.floor(Math.random() * 3),
      systemLoad: (Math.random() * 0.4 + 0.3).toFixed(2),
      dataThroughput: Math.floor(Math.random() * 100) + 50 + ' MB/s',
      latency: Math.floor(Math.random() * 50) + 20 + 'ms',
      lastUpdate: new Date().toISOString(),
      nextUpdate: new Date(Date.now() + 5000).toISOString()
    };
  }

  // Generate export data
  generateExportData(type = 'all') {
    const data = {
      metadata: {
        exportId: `export_${Date.now()}`,
        type,
        generatedAt: new Date().toISOString(),
        systemVersion: '1.2.0'
      }
    };
    
    switch (type) {
      case 'patients':
        data.patients = this.generateMockPatients(6);
        break;
      case 'alerts':
        data.alerts = this.generateMockAlerts(20);
        break;
      case 'statistics':
        data.statistics = this.generateStatistics();
        break;
      case 'trends':
        data.trends = this.generateBehaviorTrends(24, 60);
        break;
      default: // 'all'
        data.patients = this.generateMockPatients(6);
        data.alerts = this.generateMockAlerts(20);
        data.statistics = this.generateStatistics();
        data.trends = this.generateBehaviorTrends(24, 60);
        data.performance = this.generatePerformanceMetrics();
    }
    
    return data;
  }
}

module.exports = new DataGenerator();