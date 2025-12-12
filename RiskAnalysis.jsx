import React, { useState, useEffect } from 'react';
import './RiskAnalysis.css';

const RiskAnalysis = ({ patients = [], fusionData = null, speechData = null }) => {
  // State for analysis modes
  const [analysisModes, setAnalysisModes] = useState({
    speechSentiment: { active: true, running: true },
    multimodalFusion: { active: true, running: true }
  });
  
  const [riskBreakdown, setRiskBreakdown] = useState({
    video: 25,
    audio: 18,
    fused: 22,
    behavioral: 0
  });
  
  const [sentimentDistribution, setSentimentDistribution] = useState({
    negative: 15,
    neutral: 70,
    positive: 15
  });
  
  const [fusionConfidence, setFusionConfidence] = useState(94);
  const [aggregatedRisk, setAggregatedRisk] = useState(0);
  const [trends, setTrends] = useState({
    videoTrend: 'stable',
    audioTrend: 'stable',
    fusedTrend: 'stable'
  });

  // Calculate aggregated data from patients
  useEffect(() => {
    if (patients.length > 0) {
      calculateAggregatedData();
    }
  }, [patients]);

  // Update from external fusion data
  useEffect(() => {
    if (fusionData) {
      handleFusionDataUpdate(fusionData);
    }
  }, [fusionData]);

  // Update from external speech sentiment data
  useEffect(() => {
    if (speechData) {
      handleSpeechDataUpdate(speechData);
    }
  }, [speechData]);

  const calculateAggregatedData = () => {
    // Calculate average video and audio risks
    const avgVideoRisk = calculateAverage(patients, 'videoRisk');
    const avgAudioRisk = calculateAverage(patients, 'audioRisk');
    
    // Calculate aggregated sentiment distribution from all patients
    const sentimentData = calculateAggregatedSentiment(patients);
    
    // Calculate fused risk (weighted average)
    const avgRiskScore = calculateAverage(patients, 'riskScore');
    
    // Fusion calculation (weighted more towards higher risks)
    const fusedRisk = Math.round(
      (avgVideoRisk * 0.4) + (avgAudioRisk * 0.4) + (avgRiskScore * 0.2)
    );
    
    // Calculate behavioral risk based on emotions
    const behavioralRisk = calculateBehavioralRisk(patients);
    
    // Fusion confidence based on data consistency
    const riskSpread = Math.abs(avgVideoRisk - avgAudioRisk);
    const newConfidence = Math.max(60, 100 - riskSpread * 2);
    
    // Determine trends
    const newTrends = {
      videoTrend: determineTrend(avgVideoRisk, riskBreakdown.video),
      audioTrend: determineTrend(avgAudioRisk, riskBreakdown.audio),
      fusedTrend: determineTrend(fusedRisk, riskBreakdown.fused)
    };

    // Update states
    setRiskBreakdown(prev => ({
      video: avgVideoRisk,
      audio: avgAudioRisk,
      fused: fusedRisk,
      behavioral: behavioralRisk
    }));
    
    setSentimentDistribution(sentimentData);
    setFusionConfidence(newConfidence);
    setAggregatedRisk(avgRiskScore);
    setTrends(newTrends);
  };

  const calculateAverage = (dataArray, key) => {
    const validValues = dataArray.filter(item => item[key] !== undefined);
    if (validValues.length === 0) return 0;
    
    const sum = validValues.reduce((total, item) => total + item[key], 0);
    return Math.round(sum / validValues.length);
  };

  const calculateAggregatedSentiment = (patientsData) => {
    const sentimentGroups = {
      negative: ['Sad', 'Angry', 'Fear'],
      neutral: ['Neutral'],
      positive: ['Happy', 'Surprise']
    };
    
    let totalNegative = 0, totalNeutral = 0, totalPositive = 0;
    let totalWeight = 0;
    
    patientsData.forEach(patient => {
      patient.emotions?.forEach(emotion => {
        const weight = emotion.percentage;
        totalWeight += weight;
        
        if (sentimentGroups.negative.includes(emotion.name)) {
          totalNegative += weight;
        } else if (sentimentGroups.neutral.includes(emotion.name)) {
          totalNeutral += weight;
        } else if (sentimentGroups.positive.includes(emotion.name)) {
          totalPositive += weight;
        }
      });
    });
    
    // Normalize to 100%
    const normalize = (value) => Math.round((value / totalWeight) * 100);
    
    return {
      negative: normalize(totalNegative),
      neutral: normalize(totalNeutral),
      positive: normalize(totalPositive)
    };
  };

  const calculateBehavioralRisk = (patientsData) => {
    // Calculate risk based on negative emotions and current status
    let totalRisk = 0;
    
    patientsData.forEach(patient => {
      // Weight by patient's current status
      let statusWeight = 1;
      switch(patient.currentStatus?.toLowerCase()) {
        case 'critical': statusWeight = 1.5; break;
        case 'aggressive': statusWeight = 1.4; break;
        case 'agitated': statusWeight = 1.3; break;
        case 'anxious': statusWeight = 1.2; break;
        case 'unstable': statusWeight = 1.4; break;
        case 'high alert': statusWeight = 1.5; break;
        default: statusWeight = 1;
      }
      
      // Calculate negative emotion percentage
      const negativeEmotions = ['Sad', 'Angry', 'Fear'];
      const negativePercentage = patient.emotions?.reduce((sum, emotion) => 
        negativeEmotions.includes(emotion.name) ? sum + emotion.percentage : sum, 0
      ) || 0;
      
      totalRisk += (negativePercentage * statusWeight);
    });
    
    const avgRisk = totalRisk / patientsData.length;
    return Math.min(100, Math.round(avgRisk));
  };

  const determineTrend = (newValue, oldValue) => {
    if (newValue > oldValue + 5) return 'increasing';
    if (newValue < oldValue - 5) return 'decreasing';
    return 'stable';
  };

  const handleFusionDataUpdate = (data) => {
    setRiskBreakdown(prev => ({
      ...prev,
      video: data.video || prev.video,
      audio: data.audio || prev.audio,
      fused: data.fused || prev.fused,
      behavioral: data.behavioral || prev.behavioral
    }));
    
    setFusionConfidence(data.confidence || 94);
    
    // Update trends based on new data
    setTrends(prev => ({
      ...prev,
      videoTrend: determineTrend(data.video || prev.video, prev.video),
      audioTrend: determineTrend(data.audio || prev.audio, prev.audio),
      fusedTrend: determineTrend(data.fused || prev.fused, prev.fused)
    }));
  };

  const handleSpeechDataUpdate = (data) => {
    // Update sentiment distribution from speech data
    if (data.sentiment) {
      setSentimentDistribution(prev => ({
        negative: data.sentiment.negative || prev.negative,
        neutral: data.sentiment.neutral || prev.neutral,
        positive: data.sentiment.positive || prev.positive
      }));
    }
    
    // Update audio risk from speech data
    if (data.audioRisk !== undefined) {
      setRiskBreakdown(prev => {
        const newAudioRisk = data.audioRisk;
        const newFusedRisk = Math.round((prev.video + newAudioRisk + prev.behavioral) / 3);
        
        return {
          ...prev,
          audio: newAudioRisk,
          fused: newFusedRisk
        };
      });
      
      // Update audio trend
      setTrends(prev => ({
        ...prev,
        audioTrend: determineTrend(data.audioRisk, prev.audio)
      }));
    }
  };

  const toggleAnalysisMode = (mode) => {
    setAnalysisModes(prev => ({
      ...prev,
      [mode]: {
        ...prev[mode],
        running: !prev[mode].running
      }
    }));
    
    // When toggling modes, simulate data updates
    if (mode === 'speechSentiment' && !analysisModes.speechSentiment.running) {
      // Simulate new sentiment data when starting analysis
      setTimeout(() => {
        const newNegative = Math.floor(Math.random() * 25) + 10;
        const newNeutral = Math.floor(Math.random() * 50) + 30;
        const newPositive = 100 - newNegative - newNeutral;
        
        setSentimentDistribution({
          negative: newNegative,
          neutral: newNeutral,
          positive: newPositive
        });
      }, 500);
    }
  };

  const getRiskClass = (value) => {
    if (value >= 70) return 'critical';
    if (value >= 50) return 'high';
    if (value >= 30) return 'medium';
    if (value >= 15) return 'low';
    return 'very-low';
  };

  const getConfidenceClass = (value) => {
    if (value >= 90) return 'high';
    if (value >= 75) return 'medium';
    return 'low';
  };

  const getTrendIcon = (trend) => {
    switch(trend) {
      case 'increasing': return '↗';
      case 'decreasing': return '↘';
      default: return '→';
    }
  };

  const getTrendClass = (trend) => {
    switch(trend) {
      case 'increasing': return 'trend-up';
      case 'decreasing': return 'trend-down';
      default: return 'trend-stable';
    }
  };

  const getModeStatus = (mode) => {
    return analysisModes[mode].running ? 'Running' : 'Idle';
  };

  const getModeButtonClass = (mode) => {
    return analysisModes[mode].running ? 'mode-btn stop-btn' : 'mode-btn start-btn';
  };

  const getModeButtonText = (mode) => {
    return analysisModes[mode].running ? 'Stop Analysis' : 'Start Analysis';
  };

  const getModeIcon = (mode) => {
    return analysisModes[mode].running ? 'fa-stop' : 'fa-play';
  };

  const calculatePositivityRatio = () => {
    if (sentimentDistribution.negative === 0) return '∞';
    return (sentimentDistribution.positive / sentimentDistribution.negative).toFixed(1);
  };

  const getAnalysisInsights = () => {
    const insights = [];
    
    // Sentiment insights
    if (sentimentDistribution.negative > 30) {
      insights.push('Elevated negative sentiment detected');
    }
    
    if (sentimentDistribution.positive < 10) {
      insights.push('Low positivity levels observed');
    }
    
    // Risk insights
    if (riskBreakdown.fused > 60) {
      insights.push('High fused risk requires attention');
    }
    
    if (riskBreakdown.video - riskBreakdown.audio > 15) {
      insights.push('Visual indicators show higher risk than audio');
    }
    
    // Confidence insights
    if (fusionConfidence < 75) {
      insights.push('Low confidence in fusion analysis');
    }
    
    return insights.length > 0 ? insights : ['All systems operating within normal parameters'];
  };

  return (
    <div className="risk-analysis">
      <div className="analysis-header">
        <div className="header-title">
          <h2>Multimodal Risk Analysis</h2>
          <div className="last-updated">
            <i className="fas fa-sync-alt"></i>
            Updated: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
          </div>
        </div>
        <div className={`aggregated-risk risk-${getRiskClass(aggregatedRisk)}`}>
          <div className="aggregated-label">Aggregated Risk</div>
          <div className="aggregated-value">{aggregatedRisk}%</div>
        </div>
      </div>
      
      <div className="analysis-modes">
        <div className={`mode-item ${analysisModes.speechSentiment.running ? 'active' : ''}`}>
          <div className="mode-header">
            <div className="mode-icon">
              <i className="fas fa-microphone-alt"></i>
            </div>
            <div className="mode-info">
              <h3>Speech Sentiment Analysis</h3>
              <div className="mode-subtitle">Real-time audio processing</div>
            </div>
          </div>
          <div className="mode-control">
            <div className={`mode-status ${analysisModes.speechSentiment.running ? 'running' : 'idle'}`}>
              <i className={`fas fa-circle ${analysisModes.speechSentiment.running ? 'running' : 'idle'}`}></i>
              {getModeStatus('speechSentiment')}
            </div>
            <button 
              className={getModeButtonClass('speechSentiment')}
              onClick={() => toggleAnalysisMode('speechSentiment')}
            >
              <i className={`fas ${getModeIcon('speechSentiment')}`}></i>
              {getModeButtonText('speechSentiment')}
            </button>
          </div>
        </div>
        
        <div className={`mode-item ${analysisModes.multimodalFusion.running ? 'active' : ''}`}>
          <div className="mode-header">
            <div className="mode-icon">
              <i className="fas fa-merge"></i>
            </div>
            <div className="mode-info">
              <h3>Multimodal Fusion Analysis</h3>
              <div className="mode-subtitle">Cross-modal data integration</div>
            </div>
          </div>
          <div className="mode-control">
            <div className={`mode-status ${analysisModes.multimodalFusion.running ? 'running' : 'idle'}`}>
              <i className={`fas fa-circle ${analysisModes.multimodalFusion.running ? 'running' : 'idle'}`}></i>
              {getModeStatus('multimodalFusion')}
            </div>
            <button 
              className={getModeButtonClass('multimodalFusion')}
              onClick={() => toggleAnalysisMode('multimodalFusion')}
            >
              <i className={`fas ${getModeIcon('multimodalFusion')}`}></i>
              {getModeButtonText('multimodalFusion')}
            </button>
          </div>
        </div>
      </div>
      
      <div className="risk-breakdown">
        <div className="breakdown-header">
          <h3>
            <i className="fas fa-chart-pie"></i>
            Risk Breakdown
          </h3>
          <div className="breakdown-source">
            <i className="fas fa-database"></i>
            {patients.length} patients analyzed
          </div>
        </div>
        <div className="breakdown-items">
          {[
            { label: 'Video Analysis', value: riskBreakdown.video, trend: trends.videoTrend, icon: 'fa-video' },
            { label: 'Audio Analysis', value: riskBreakdown.audio, trend: trends.audioTrend, icon: 'fa-microphone' },
            { label: 'Behavioral Analysis', value: riskBreakdown.behavioral, trend: 'stable', icon: 'fa-brain' },
            { label: 'Fused Risk Score', value: riskBreakdown.fused, trend: trends.fusedTrend, icon: 'fa-wave-square' }
          ].map((item, index) => (
            <div key={index} className="breakdown-item">
              <div className="item-header">
                <div className={`item-icon ${getRiskClass(item.value)}`}>
                  <i className={`fas ${item.icon}`}></i>
                </div>
                <div className="item-info">
                  <span className="item-label">{item.label}</span>
                  <div className="item-trend">
                    <span className={`trend-indicator ${getTrendClass(item.trend)}`}>
                      {getTrendIcon(item.trend)}
                    </span>
                    <span className="trend-text">{item.trend}</span>
                  </div>
                </div>
              </div>
              <div className={`item-value risk-${getRiskClass(item.value)}`}>
                {item.value}% risk
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="sentiment-distribution">
        <div className="sentiment-header">
          <h3>
            <i className="fas fa-chart-bar"></i>
            Sentiment Distribution
          </h3>
          <div className="data-source">
            <i className="fas fa-microphone"></i>
            {analysisModes.speechSentiment.running ? 'Live analysis' : 'Historical data'}
          </div>
        </div>
        <div className="sentiment-chart">
          <div 
            className="sentiment-bar negative" 
            style={{ width: `${sentimentDistribution.negative}%` }}
            title={`Negative sentiment: ${sentimentDistribution.negative}%`}
          >
            <div className="sentiment-content">
              <span className="sentiment-label">
                <i className="fas fa-frown"></i>
                Negative
              </span>
              <span className="sentiment-value">{sentimentDistribution.negative}%</span>
            </div>
          </div>
          <div 
            className="sentiment-bar neutral" 
            style={{ width: `${sentimentDistribution.neutral}%` }}
            title={`Neutral sentiment: ${sentimentDistribution.neutral}%`}
          >
            <div className="sentiment-content">
              <span className="sentiment-label">
                <i className="fas fa-meh"></i>
                Neutral
              </span>
              <span className="sentiment-value">{sentimentDistribution.neutral}%</span>
            </div>
          </div>
          <div 
            className="sentiment-bar positive" 
            style={{ width: `${sentimentDistribution.positive}%` }}
            title={`Positive sentiment: ${sentimentDistribution.positive}%`}
          >
            <div className="sentiment-content">
              <span className="sentiment-label">
                <i className="fas fa-smile"></i>
                Positive
              </span>
              <span className="sentiment-value">{sentimentDistribution.positive}%</span>
            </div>
          </div>
        </div>
        <div className="sentiment-stats">
          <div className="stat-item">
            <div className="stat-label">
              <i className="fas fa-chart-line"></i>
              Positivity Ratio
            </div>
            <div className={`stat-value ${sentimentDistribution.positive > 20 ? 'high' : 'low'}`}>
              {calculatePositivityRatio()}:1
            </div>
          </div>
          <div className="stat-item">
            <div className="stat-label">
              <i className="fas fa-exclamation-triangle"></i>
              Negative Impact
            </div>
            <div className={`stat-value ${sentimentDistribution.negative > 25 ? 'high' : 'low'}`}>
              {Math.round(sentimentDistribution.negative * 0.8)}%
            </div>
          </div>
        </div>
      </div>
      
      <div className="fusion-confidence">
        <div className="confidence-header">
          <h3>
            <i className="fas fa-shield-alt"></i>
            Fusion Confidence
          </h3>
          <div className="confidence-subtitle">Analysis reliability score</div>
        </div>
        <div className="confidence-content">
          <div className={`confidence-score ${getConfidenceClass(fusionConfidence)}`}>
            <div className="score-value">{fusionConfidence}%</div>
            <div className="score-label">Confidence Level</div>
            <div className="confidence-meter">
              <div 
                className="meter-fill" 
                style={{ width: `${fusionConfidence}%` }}
              ></div>
            </div>
            <div className="confidence-description">
              {fusionConfidence >= 90 ? 'High reliability' : 
               fusionConfidence >= 75 ? 'Moderate reliability' : 
               'Low reliability - manual review recommended'}
            </div>
          </div>
          <div className="fusion-details">
            <div className="detail-item">
              <div className="detail-label">Data Sources</div>
              <div className="detail-value">
                <span className="source-badge">
                  <i className="fas fa-eye"></i> Video
                </span>
                <span className="source-badge">
                  <i className="fas fa-ear"></i> Audio
                </span>
                <span className="source-badge">
                  <i className="fas fa-brain"></i> Behavioral
                </span>
              </div>
            </div>
            <div className="detail-item">
              <div className="detail-label">Update Frequency</div>
              <div className="detail-value">Real-time</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="analysis-insights">
        <div className="insights-header">
          <h3>
            <i className="fas fa-lightbulb"></i>
            Analysis Insights
          </h3>
          <div className="insights-count">
            {getAnalysisInsights().length} insights
          </div>
        </div>
        <div className="insights-list">
          {getAnalysisInsights().map((insight, index) => (
            <div key={index} className="insight-item">
              <div className="insight-icon">
                <i className="fas fa-info-circle"></i>
              </div>
              <div className="insight-text">{insight}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RiskAnalysis;