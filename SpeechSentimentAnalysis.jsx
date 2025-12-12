import React, { useState, useEffect, useRef } from 'react';
import './SpeechSentimentAnalysis.css';

const SpeechSentimentAnalysis = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [sentimentData, setSentimentData] = useState({
    happy: 25,
    sad: 20,
    neutral: 40,
    angry: 10,
    fearful: 5
  });
  const [riskScore, setRiskScore] = useState(25);
  const [transcript, setTranscript] = useState("");
  const [audioLevel, setAudioLevel] = useState(30);
  const [activeAnalysis, setActiveAnalysis] = useState('speech'); // 'speech', 'video', 'audio'
  const [currentEmotion, setCurrentEmotion] = useState("neutral");
  const [sessionDuration, setSessionDuration] = useState(0);
  const [videoStream, setVideoStream] = useState(null);
  const [audioStream, setAudioStream] = useState(null);
  const [isVideoAvailable, setIsVideoAvailable] = useState(true);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);

  // Initialize video when component mounts and videoStream changes
  useEffect(() => {
    if (videoRef.current && videoStream) {
      videoRef.current.srcObject = videoStream;
    }
  }, [videoStream]);

  // Session timer
  useEffect(() => {
    let timer;
    if (isRecording) {
      timer = setInterval(() => {
        setSessionDuration(prev => prev + 1);
      }, 1000);
    } else {
      setSessionDuration(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  // Audio visualization and sentiment simulation
  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        // Simulate dynamic audio levels
        const newLevel = Math.floor(Math.random() * 40) + 40;
        setAudioLevel(newLevel);
        
        // Simulate changing emotions based on audio patterns
        simulateEmotionDetection();
      }, 2000);
      
      return () => clearInterval(interval);
    } else {
      setAudioLevel(30);
    }
  }, [isRecording]);

  const simulateEmotionDetection = () => {
    // Simulate real emotion detection based on audio patterns
    const emotions = ['happy', 'sad', 'neutral', 'angry', 'fearful'];
    const weights = [30, 25, 20, 15, 10]; // Base weights
    const audioImpact = audioLevel > 60 ? 0.3 : 0.1; // Loud audio might indicate strong emotion
    
    // Generate random but realistic sentiment data
    const newSentimentData = {};
    let total = 0;
    
    emotions.forEach((emotion, index) => {
      const baseWeight = weights[index];
      const randomVariation = Math.random() * 20 - 10; // -10 to +10
      const audioAdjustment = emotion === 'angry' || emotion === 'happy' ? 
        audioImpact * 20 : 
        emotion === 'sad' || emotion === 'fearful' ? 
        audioImpact * 10 : 0;
      
      const value = Math.max(5, Math.min(95, baseWeight + randomVariation + audioAdjustment));
      newSentimentData[emotion] = Math.round(value);
      total += value;
    });
    
    // Normalize to 100%
    emotions.forEach(emotion => {
      newSentimentData[emotion] = Math.round((newSentimentData[emotion] / total) * 100);
    });
    
    // Ensure total is 100%
    const finalTotal = Object.values(newSentimentData).reduce((a, b) => a + b, 0);
    if (finalTotal !== 100) {
      newSentimentData.happy += (100 - finalTotal);
    }
    
    setSentimentData(newSentimentData);
    
    // Determine dominant emotion
    const dominantEmotion = Object.entries(newSentimentData)
      .reduce((a, b) => a[1] > b[1] ? a : b)[0];
    setCurrentEmotion(dominantEmotion);
    
    // Update risk score based on emotions
    const negativeEmotions = newSentimentData.sad + newSentimentData.angry + newSentimentData.fearful;
    const newRiskScore = Math.min(95, Math.max(5, Math.round(negativeEmotions * 0.8)));
    setRiskScore(newRiskScore);
    
    // Update transcript based on detected emotion
    updateTranscript(dominantEmotion, newRiskScore);
  };

  const updateTranscript = (emotion, risk) => {
    const transcripts = {
      happy: "Patient is expressing positive emotions and satisfaction. Voice tone indicates comfort and contentment with the treatment progress.",
      sad: "Patient shows signs of sadness and low mood. Speech patterns suggest emotional distress that requires attention.",
      neutral: "Patient maintains neutral emotional state. Speech patterns are consistent and show normal engagement levels.",
      angry: "Patient displays signs of frustration or anger. Elevated voice pitch and intensity detected, suggesting agitation.",
      fearful: "Patient exhibits anxiety and fear indicators. Speech shows hesitation and elevated stress markers."
    };
    
    const riskNote = risk > 40 ? ` Risk assessment indicates elevated concern (${risk}%).` : " Risk level is within normal range.";
    setTranscript(transcripts[emotion] + riskNote);
  };

  const handleStartRecording = () => {
    setIsRecording(!isRecording);
    
    if (!isRecording) {
      // Start with initial simulation
      simulateEmotionDetection();
    } else {
      // Stop all streams
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        setVideoStream(null);
      }
      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        setAudioStream(null);
      }
      setTranscript("");
      setActiveAnalysis('speech');
    }
  };

  const handleVideoAnalysis = async () => {
    try {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
        setVideoStream(null);
        setActiveAnalysis('speech');
        return;
      }
      
      // Check if camera is available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      
      if (videoDevices.length === 0) {
        alert('No camera found on this device.');
        setIsVideoAvailable(false);
        return;
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user' // Use front camera
        },
        audio: false 
      });
      
      setVideoStream(stream);
      setActiveAnalysis('video');
      setIsVideoAvailable(true);
      
      // Start emotion detection from video (simulated)
      startVideoEmotionDetection();
      
    } catch (error) {
      console.error('Error accessing camera:', error);
      setIsVideoAvailable(false);
      
      if (error.name === 'NotAllowedError') {
        alert('Camera access denied. Please allow camera permissions to use video analysis.');
      } else if (error.name === 'NotFoundError') {
        alert('No camera found on this device.');
      } else {
        alert('Unable to access camera. Please check your camera connection and permissions.');
      }
    }
  };

  const startVideoEmotionDetection = () => {
    // Simulated video emotion detection
    const interval = setInterval(() => {
      if (!videoStream) {
        clearInterval(interval);
        return;
      }
      
      // Simulate emotion detection from facial expressions
      const videoEmotions = ['happy', 'neutral', 'sad', 'surprised'];
      const randomEmotion = videoEmotions[Math.floor(Math.random() * videoEmotions.length)];
      
      // Update sentiment data based on video analysis
      const newData = { ...sentimentData };
      Object.keys(newData).forEach(key => {
        if (key === randomEmotion) {
          newData[key] = Math.min(95, newData[key] + 15);
        } else {
          newData[key] = Math.max(5, newData[key] - 5);
        }
      });
      
      // Normalize
      const total = Object.values(newData).reduce((a, b) => a + b, 0);
      Object.keys(newData).forEach(key => {
        newData[key] = Math.round((newData[key] / total) * 100);
      });
      
      setSentimentData(newData);
      setCurrentEmotion(randomEmotion);
      
      // Add video-specific transcript
      const videoTranscripts = {
        happy: "Video analysis: Smiling facial expressions detected. Positive engagement observed.",
        neutral: "Video analysis: Neutral facial expressions. Normal attentiveness.",
        sad: "Video analysis: Downward gaze and subdued expressions detected. Possible low mood.",
        surprised: "Video analysis: Surprised expressions detected. Heightened alertness."
      };
      
      if (videoTranscripts[randomEmotion]) {
        setTranscript(videoTranscripts[randomEmotion] + " (Video Analysis Active)");
      }
      
    }, 3000);
  };

  const handleAudioAnalysis = async () => {
    try {
      if (audioStream) {
        audioStream.getTracks().forEach(track => track.stop());
        setAudioStream(null);
        setActiveAnalysis('speech');
        if (audioContextRef.current) {
          audioContextRef.current.close();
        }
        return;
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        },
        video: false 
      });
      
      setAudioStream(stream);
      setActiveAnalysis('audio');
      
      // Start audio analysis
      startAudioAnalysis(stream);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const startAudioAnalysis = (stream) => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioContext = new AudioContext();
    const analyser = audioContext.createAnalyser();
    
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;
    
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);
    
    analyser.fftSize = 256;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const analyzeAudio = () => {
      if (!audioStream) return;
      
      analyser.getByteFrequencyData(dataArray);
      
      // Calculate average frequency
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;
      setAudioLevel(average);
      
      // Simulate emotion based on audio characteristics
      const pitch = average;
      let detectedEmotion = 'neutral';
      
      if (pitch > 150) detectedEmotion = 'angry';
      else if (pitch > 100) detectedEmotion = 'happy';
      else if (pitch > 70) detectedEmotion = 'neutral';
      else if (pitch > 40) detectedEmotion = 'sad';
      else detectedEmotion = 'fearful';
      
      // Update sentiment data
      const newData = { ...sentimentData };
      Object.keys(newData).forEach(key => {
        if (key === detectedEmotion) {
          newData[key] = Math.min(95, newData[key] + 20);
        } else {
          newData[key] = Math.max(5, newData[key] - 8);
        }
      });
      
      // Normalize
      const total = Object.values(newData).reduce((a, b) => a + b, 0);
      Object.keys(newData).forEach(key => {
        newData[key] = Math.round((newData[key] / total) * 100);
      });
      
      setSentimentData(newData);
      setCurrentEmotion(detectedEmotion);
      
      requestAnimationFrame(analyzeAudio);
    };
    
    analyzeAudio();
    
    // Set audio-specific transcript
    setTranscript("Real-time audio analysis active. Monitoring voice frequency, pitch, and intensity patterns. (Audio Analysis Active)");
  };

  const sentimentItems = [
    { 
      label: "Happy", 
      value: sentimentData.happy, 
      color: "#38b000", 
      icon: "fas fa-smile",
      emotion: "happy"
    },
    { 
      label: "Sad", 
      value: sentimentData.sad, 
      color: "#4361ee", 
      icon: "fas fa-frown",
      emotion: "sad"
    },
    { 
      label: "Neutral", 
      value: sentimentData.neutral, 
      color: "#00b4d8", 
      icon: "fas fa-meh",
      emotion: "neutral"
    },
    { 
      label: "Angry", 
      value: sentimentData.angry, 
      color: "#ff5400", 
      icon: "fas fa-angry",
      emotion: "angry"
    },
    { 
      label: "Fearful", 
      value: sentimentData.fearful, 
      color: "#7209b7", 
      icon: "fas fa-surprise",
      emotion: "fearful"
    }
  ];

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  return (
    <div className="speech-analysis-container">
      <div className="analysis-card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Speech Sentiment Analysis</h2>
            <p className="card-subtitle">Real-time voice emotion detection and analysis</p>
          </div>
          <div className="feature-icon speech-icon">
            <i className="fas fa-microphone-alt"></i>
          </div>
        </div>
        
        {/* Active Analysis Indicator */}
        <div className="active-analysis-indicator">
          <div className={`analysis-mode ${activeAnalysis === 'speech' ? 'active' : ''}`}>
            <i className="fas fa-microphone"></i> Speech Analysis
          </div>
          <div className={`analysis-mode ${activeAnalysis === 'video' ? 'active' : ''}`}>
            <i className="fas fa-video"></i> Video Analysis
          </div>
          <div className={`analysis-mode ${activeAnalysis === 'audio' ? 'active' : ''}`}>
            <i className="fas fa-headphones"></i> Audio Analysis
          </div>
        </div>
        
        <div className="analysis-controls">
          <button 
            className={`control-btn ${isRecording ? 'active recording' : ''}`}
            onClick={handleStartRecording}
          >
            <i className={`fas ${isRecording ? 'fa-stop-circle' : 'fa-play-circle'}`}></i>
            <span>{isRecording ? 'Stop Analysis' : 'Start Analysis'}</span>
          </button>
          <button 
            className={`control-btn ${videoStream ? 'active' : ''} ${!isVideoAvailable ? 'disabled' : ''}`}
            onClick={handleVideoAnalysis}
            disabled={!isVideoAvailable && !videoStream}
          >
            <i className="fas fa-video"></i>
            <span>{videoStream ? 'Stop Video' : 'Video Analysis'}</span>
            {!isVideoAvailable && !videoStream && <span className="tooltip">Camera unavailable</span>}
          </button>
          <button 
            className={`control-btn ${audioStream ? 'active' : ''}`}
            onClick={handleAudioAnalysis}
          >
            <i className="fas fa-headphones-alt"></i>
            <span>{audioStream ? 'Stop Audio' : 'Audio Analysis'}</span>
          </button>
        </div>

        {/* Video Preview */}
        {videoStream && (
          <div className="video-preview-container">
            <h3 className="section-title">
              <i className="fas fa-video"></i> Live Video Feed
              <span className="video-status">
                <i className="fas fa-circle video-recording"></i> Active
              </span>
            </h3>
            <div className="video-wrapper">
              <video 
                ref={videoRef}
                autoPlay 
                playsInline
                muted
                className="live-video"
              />
              <div className="video-overlay">
                <div className="current-emotion-badge">
                  <i className="fas fa-user-circle"></i>
                  Detecting: {currentEmotion}
                </div>
                <div className="video-controls">
                  <button 
                    className="video-control-btn"
                    onClick={handleVideoAnalysis}
                  >
                    <i className="fas fa-stop"></i> Stop Camera
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Camera Not Available Message */}
        {!isVideoAvailable && !videoStream && (
          <div className="camera-unavailable">
            <i className="fas fa-video-slash"></i>
            <h4>Camera Not Available</h4>
            <p>Please check if your camera is connected and permissions are granted.</p>
            <button 
              className="control-btn"
              onClick={handleVideoAnalysis}
            >
              <i className="fas fa-sync"></i> Retry Camera Access
            </button>
          </div>
        )}

        {/* Audio Visualizer */}
        <div className="audio-visualizer">
          <div className="visualizer-title">
            <i className="fas fa-wave-square"></i>
            Live Audio Input
            {isRecording && <span className="recording-indicator"><i className="fas fa-circle"></i> Recording</span>}
            {currentEmotion && (
              <span className="current-emotion" style={{
                backgroundColor: sentimentItems.find(s => s.emotion === currentEmotion)?.color + '20',
                color: sentimentItems.find(s => s.emotion === currentEmotion)?.color
              }}>
                <i className={sentimentItems.find(s => s.emotion === currentEmotion)?.icon}></i>
                {currentEmotion}
              </span>
            )}
          </div>
          <div className="visualizer-bars">
            {Array.from({ length: 25 }).map((_, i) => (
              <div 
                key={i}
                className="visualizer-bar"
                style={{
                  height: `${isRecording || audioStream || videoStream ? 
                    Math.random() * 30 + audioLevel / 3 : 10}%`,
                  animationDelay: `${i * 0.03}s`
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* Sentiment Results */}
        <div className="sentiment-results">
          <h3 className="section-title">Emotion Detection Results</h3>
          
          <div className="sentiment-grid">
            {sentimentItems.map((item, index) => (
              <div 
                key={index} 
                className={`sentiment-item ${currentEmotion === item.emotion ? 'dominant-emotion' : ''}`}
              >
                <div className="sentiment-info">
                  <div className="sentiment-icon" style={{ backgroundColor: item.color }}>
                    <i className={item.icon}></i>
                  </div>
                  <div>
                    <div className="sentiment-label">{item.label}</div>
                    <div className="sentiment-value" style={{ color: item.color }}>
                      {item.value}%
                    </div>
                  </div>
                </div>
                <div className="sentiment-bar">
                  <div 
                    className="sentiment-fill"
                    style={{
                      width: `${item.value}%`,
                      backgroundColor: item.color
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="risk-assessment">
          <div className="risk-header">
            <h3 className="section-title">Risk Assessment</h3>
            <div className="risk-score" style={{ 
              backgroundColor: riskScore > 40 ? 'rgba(255, 84, 0, 0.15)' : 
                              riskScore > 25 ? 'rgba(255, 193, 7, 0.15)' : 'rgba(56, 176, 0, 0.15)',
              color: riskScore > 40 ? '#ff5400' : 
                    riskScore > 25 ? '#ff9800' : '#38b000'
            }}>
              {riskScore}% risk
            </div>
          </div>
          
          {transcript && (
            <div className="transcript-container">
              <div className="transcript-header">
                <i className="fas fa-comment-medical"></i>
                <span>Analysis Transcript</span>
              </div>
              <p className="transcript-text">{transcript}</p>
            </div>
          )}

          <div className="risk-indicators">
            <div className="risk-indicator">
              <i className="fas fa-exclamation-triangle"></i>
              <span>{riskScore > 40 ? 'High risk detected' : 'Moderate risk'}</span>
            </div>
            <div className="risk-indicator">
              <i className="fas fa-heartbeat"></i>
              <span>{currentEmotion === 'sad' || currentEmotion === 'fearful' ? 'Emotional distress detected' : 'Normal emotional state'}</span>
            </div>
            <div className="risk-indicator">
              <i className="fas fa-bell"></i>
              <span>{riskScore > 40 ? 'Immediate attention recommended' : 'Regular monitoring sufficient'}</span>
            </div>
          </div>
        </div>

        {/* Patient Context */}
        <div className="patient-context">
          <h3 className="section-title">Patient Context</h3>
          <div className="patient-info-grid">
            <div className="patient-info-item">
              <div className="info-label">
                <i className="fas fa-user-injured"></i>
                Current Patient
              </div>
              <div className="info-value">John D. (Room 101)</div>
            </div>
            <div className="patient-info-item">
              <div className="info-label">
                <i className="fas fa-clock"></i>
                Session Duration
              </div>
              <div className="info-value">{formatTime(sessionDuration)}</div>
            </div>
            <div className="patient-info-item">
              <div className="info-label">
                <i className="fas fa-chart-line"></i>
                Voice Stability
              </div>
              <div className="info-value">
                {audioLevel > 60 ? 'High' : audioLevel > 30 ? 'Moderate' : 'Low'}
              </div>
            </div>
            <div className="patient-info-item">
              <div className="info-label">
                <i className="fas fa-volume-up"></i>
                Audio Level
              </div>
              <div className="info-value">{Math.round(audioLevel)}%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpeechSentimentAnalysis;