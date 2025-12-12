// components/FacialEmotionRecognition.jsx
import React, { useState, useEffect, useRef } from "react";
import "./FacialEmotionRecognition.css";

const FacialEmotionRecognition = ({ onDataUpdate, patients }) => {
  const [cameraOn, setCameraOn] = useState(false);
  const videoRef = useRef(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const detectionIntervalRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const canvasRef = useRef(null); // Add canvas for face detection visualization

  const [emotions, setEmotions] = useState({
    neutral: 60,
    happy: 20,
    sad: 10,
    angry: 5,
    surprised: 3,
    fearful: 2,
  });

  const [currentEmotion, setCurrentEmotion] = useState("neutral");
  const [detectionActive, setDetectionActive] = useState(false);
  const [liveDetectionData, setLiveDetectionData] = useState(null);
  const [showFaceBox, setShowFaceBox] = useState(true); // Control face box display

  const emotionColors = {
    neutral: "#4dabf7",
    happy: "#51cf66",
    sad: "#ff6b6b",
    angry: "#ff922b",
    surprised: "#ffd43b",
    fearful: "#cc5de8",
  };

  const emotionIcons = {
    neutral: "fas fa-meh",
    happy: "fas fa-smile",
    sad: "fas fa-frown",
    angry: "fas fa-angry",
    surprised: "fas fa-surprise",
    fearful: "fas fa-flushed",
  };

  // Initialize with first patient if available
  useEffect(() => {
    if (patients && patients.length > 0 && !selectedPatient) {
      setSelectedPatient(patients[0]);
    }
  }, [patients]);

  // Start camera with actual webcam access
  const startCamera = async () => {
    try {
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user"
        },
        audio: false
      });

      // Set the stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play(); // Ensure video plays
        mediaStreamRef.current = stream;
      }

      setCameraOn(true);
      setDetectionActive(true);
      startLiveDetection();
      return true;
    } catch (error) {
      console.error("Error accessing camera:", error);
      alert("Unable to access camera. Please ensure you've granted camera permissions.");
      return false;
    }
  };

  // Stop camera and release resources
  const stopCamera = async () => {
    // Stop all tracks in the stream
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      mediaStreamRef.current = null;
    }

    // Clear video source
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraOn(false);
    setDetectionActive(false);
    
    // Clear the detection interval
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    
    // Reset emotions to default when camera is off
    setEmotions({
      neutral: 60,
      happy: 20,
      sad: 10,
      angry: 5,
      surprised: 3,
      fearful: 2,
    });
    setCurrentEmotion("neutral");
    setLiveDetectionData(null);
  };

  // Handle camera toggle
  const handleCameraToggle = async () => {
    if (cameraOn) {
      await stopCamera();
    } else {
      await startCamera();
    }
  };

  // Generate emotion percentages based on "camera detection"
  const generateEmotionsBasedOnDetection = () => {
    const baseEmotions = {
      neutral: Math.random() * 30 + 40,
      happy: Math.random() * 25 + 10,
      sad: Math.random() * 15 + 5,
      angry: Math.random() * 10 + 2,
      surprised: Math.random() * 8 + 1,
      fearful: Math.random() * 6 + 1,
    };

    // Normalize to 100%
    let total = Object.values(baseEmotions).reduce((sum, val) => sum + val, 0);
    const normalizedEmotions = {};
    
    Object.keys(baseEmotions).forEach(emotion => {
      normalizedEmotions[emotion] = Math.round((baseEmotions[emotion] / total) * 100);
    });

    return normalizedEmotions;
  };

  // Draw face detection box and expression on canvas
  const drawFaceDetection = (canvas, emotion, confidence) => {
    if (!canvas || !cameraOn) return;

    const ctx = canvas.getContext('2d');
    const video = videoRef.current;
    
    if (!video || video.videoWidth === 0) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas (optional, for debugging)
    // ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw face bounding box (simulated - you would get real coordinates from a face detection API)
    const boxWidth = canvas.width * 0.6;
    const boxHeight = canvas.height * 0.7;
    const boxX = (canvas.width - boxWidth) / 2;
    const boxY = (canvas.height - boxHeight) / 2;

    if (showFaceBox) {
      // Draw face bounding box
      ctx.strokeStyle = emotionColors[emotion] || "#4dabf7";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
      ctx.setLineDash([]);

      // Draw emotion text above box
      ctx.fillStyle = emotionColors[emotion] || "#4dabf7";
      ctx.font = "bold 24px Arial";
      ctx.textAlign = "center";
      ctx.fillText(
        `${emotion.charAt(0).toUpperCase() + emotion.slice(1)} (${confidence}%)`, 
        canvas.width / 2, 
        boxY - 20
      );

      // Draw expression indicators (simplified facial features)
      // Eyes
      const eyeSize = 10;
      const leftEyeX = boxX + boxWidth * 0.3;
      const rightEyeX = boxX + boxWidth * 0.7;
      const eyeY = boxY + boxHeight * 0.4;
      
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.arc(leftEyeX, eyeY, eyeSize, 0, Math.PI * 2);
      ctx.arc(rightEyeX, eyeY, eyeSize, 0, Math.PI * 2);
      ctx.fill();

      // Mouth (varies based on emotion)
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 4;
      ctx.beginPath();
      
      const mouthY = boxY + boxHeight * 0.7;
      const mouthWidth = boxWidth * 0.4;
      
      switch(emotion) {
        case 'happy':
          // Smile
          ctx.arc(
            boxX + boxWidth/2, 
            mouthY + 10, 
            mouthWidth/2, 
            0, 
            Math.PI, 
            false
          );
          break;
        case 'sad':
          // Frown
          ctx.arc(
            boxX + boxWidth/2, 
            mouthY - 10, 
            mouthWidth/2, 
            Math.PI, 
            0, 
            true
          );
          break;
        default:
          // Neutral mouth
          ctx.moveTo(boxX + boxWidth/2 - mouthWidth/2, mouthY);
          ctx.lineTo(boxX + boxWidth/2 + mouthWidth/2, mouthY);
      }
      ctx.stroke();
    }
  };

  // Simulated Live Detection Functionality
  const startLiveDetection = () => {
    // Clear any existing interval
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }

    // Start new detection interval
    detectionIntervalRef.current = setInterval(() => {
      if (!detectionActive || !cameraOn) {
        if (detectionIntervalRef.current) {
          clearInterval(detectionIntervalRef.current);
          detectionIntervalRef.current = null;
        }
        return;
      }

      // Generate new emotion percentages
      const updatedEmotions = generateEmotionsBasedOnDetection();
      setEmotions(updatedEmotions);

      // Find dominant emotion
      const entries = Object.entries(updatedEmotions);
      const dominant = entries.reduce((prev, current) => 
        prev[1] > current[1] ? prev : current
      )[0];
      setCurrentEmotion(dominant);

      // Calculate confidence based on how dominant the emotion is
      const maxValue = Math.max(...Object.values(updatedEmotions));
      const confidence = Math.round((maxValue / 100) * 80 + 20);

      // Prepare live detection data
      const liveData = {
        timestamp: new Date().toISOString(),
        dominantEmotion: dominant,
        emotions: updatedEmotions,
        confidence: confidence,
        patientId: selectedPatient?.id || null,
        videoRisk: calculateRiskFromEmotion(dominant, updatedEmotions)
      };

      setLiveDetectionData(liveData);

      // Draw face detection on canvas
      if (canvasRef.current) {
        drawFaceDetection(canvasRef.current, dominant, confidence);
      }

      // Update parent component if callback exists
      if (onDataUpdate) {
        onDataUpdate(liveData);
      }
    }, 2000);
  };

  // Calculate risk score based on emotions
  const calculateRiskFromEmotion = (dominant, emotionData) => {
    const riskMapping = {
      angry: 75,
      fearful: 60,
      sad: 45,
      surprised: 35,
      neutral: 25,
      happy: 15,
    };

    let baseRisk = riskMapping[dominant] || 30;
    
    // Adjust based on intensity of negative emotions
    const negativeIntensity = (emotionData.angry || 0) + (emotionData.fearful || 0);
    const adjustment = Math.min(30, negativeIntensity / 3);
    
    return Math.min(100, baseRisk + adjustment);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Simulated Emotion Changes for demonstration when camera is off
  useEffect(() => {
    if (!detectionActive) {
      const interval = setInterval(() => {
        setEmotions(prev => {
          const updated = {};
          let total = 0;

          Object.keys(prev).forEach((e) => {
            const value = prev[e] + (Math.random() * 5 - 2.5);
            const fixed = Math.min(100, Math.max(1, value));
            updated[e] = Math.round(fixed);
            total += fixed;
          });

          // Normalize to 100%
          const normalized = {};
          Object.keys(updated).forEach((e) => {
            normalized[e] = Math.round((updated[e] / total) * 100);
          });

          // Find dominant emotion
          const dom = Object.keys(normalized).reduce((a, b) =>
            normalized[a] > normalized[b] ? a : b
          );
          setCurrentEmotion(dom);

          return normalized;
        });
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [detectionActive]);

  // Handle video loaded metadata
  const handleVideoLoaded = () => {
    if (videoRef.current && canvasRef.current && cameraOn) {
      // Draw initial face detection
      drawFaceDetection(
        canvasRef.current, 
        currentEmotion, 
        liveDetectionData?.confidence || 50
      );
    }
  };

  return (
    <div className="facial-emotion-container">
      {/* LIVE CAMERA SECTION */}
      <div className="live-detection-section">
        <div className="section-header">
          <h3>Live Camera Detection</h3>
          {detectionActive && (
            <div className="live-badge">
              <span className="live-dot"></span>
              LIVE
            </div>
          )}
        </div>

        {/* Camera Box */}
        <div className={`camera-box ${cameraOn ? "active" : ""}`}>
          {!cameraOn ? (
            <div className="camera-placeholder" onClick={startCamera}>
              <div className="camera-icon">
                <i className="fas fa-video"></i>
              </div>
              <p>Click to start camera</p>
              {selectedPatient && (
                <p className="patient-info">
                  Patient: <strong>{selectedPatient.name}</strong>
                </p>
              )}
            </div>
          ) : (
            <div className="live-video-container">
              {/* Video element for webcam feed */}
              <video 
                ref={videoRef}
                className="camera-video"
                autoPlay 
                playsInline
                muted
                onLoadedMetadata={handleVideoLoaded}
              />
              
              {/* Canvas overlay for face detection visualization */}
              <canvas 
                ref={canvasRef}
                className="face-detection-canvas"
              />
              
              {/* Compact emotion display (only shows basic info) */}
              <div className="compact-emotion-display">
                <div className="compact-emotion-icon">
                  <i 
                    className={emotionIcons[currentEmotion]} 
                    style={{ color: emotionColors[currentEmotion] }}
                  ></i>
                </div>
                <div className="compact-emotion-info">
                  <div className="compact-emotion-name">
                    {currentEmotion.charAt(0).toUpperCase() + currentEmotion.slice(1)}
                  </div>
                  <div className="compact-emotion-confidence">
                    {liveDetectionData?.confidence || 0}% confidence
                  </div>
                </div>
              </div>

              {/* Face detection controls */}
              <div className="face-detection-controls">
                <button 
                  className="face-box-toggle"
                  onClick={() => setShowFaceBox(!showFaceBox)}
                  title={showFaceBox ? "Hide face box" : "Show face box"}
                >
                  <i className={`fas ${showFaceBox ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  {showFaceBox ? ' Hide Box' : ' Show Box'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Camera Control Button */}
        <button 
          className={`cam-btn ${cameraOn ? 'active' : ''}`}
          onClick={handleCameraToggle}
        >
          {cameraOn ? (
            <>
              <i className="fas fa-video-slash"></i>
              Turn Off Camera
            </>
          ) : (
            <>
              <i className="fas fa-video"></i>
              Start Camera
            </>
          )}
        </button>

        {/* Detailed Emotion Analysis Card (Separate from video) */}
        {liveDetectionData && detectionActive && (
          <div className="live-status-card">
            <div className="status-header">
              <h4>Real-time Emotion Analysis</h4>
              <span className="confidence-badge">
                {liveDetectionData.confidence}% confidence
              </span>
            </div>
            <div className="status-details">
              <div className="status-item">
                <span className="label">Dominant Emotion:</span>
                <span 
                  className="value" 
                  style={{ color: emotionColors[currentEmotion] }}
                >
                  {currentEmotion.charAt(0).toUpperCase() + currentEmotion.slice(1)}
                </span>
                <i 
                  className={`${emotionIcons[currentEmotion]} status-icon`}
                  style={{ color: emotionColors[currentEmotion] }}
                ></i>
              </div>
              <div className="status-item">
                <span className="label">Video Risk Score:</span>
                <span className="value risk-value">
                  {liveDetectionData.videoRisk}%
                  <div className="risk-meter">
                    <div 
                      className="risk-fill"
                      style={{ width: `${liveDetectionData.videoRisk}%` }}
                    ></div>
                  </div>
                </span>
              </div>
              <div className="status-item">
                <span className="label">Detection Updates:</span>
                <span className="value">Every 2 seconds</span>
              </div>
              <div className="status-item">
                <span className="label">Patient:</span>
                <span className="value patient-name">
                  {selectedPatient?.name || "Not selected"}
                </span>
              </div>
            </div>
            <div className="status-footer">
              <span className="timestamp">
                Last update: {new Date(liveDetectionData.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* EMOTIONS EXPRESSIONS SECTION */}
      <div className="emotion-values">
        <div className="values-header">
          <h3>Emotion Analysis {detectionActive ? "(Live)" : "(Static)"}</h3>
          <div className="current-emotion">
            <span className="label">Dominant:</span>
            <span 
              className="value" 
              style={{ color: emotionColors[currentEmotion] }}
            >
              {currentEmotion.charAt(0).toUpperCase() + currentEmotion.slice(1)}
            </span>
            <span className="confidence">
              {liveDetectionData?.confidence || "N/A"}%
            </span>
          </div>
        </div>

        <div className="emotion-grid">
          {Object.entries(emotions).map(([emo, val]) => (
            <div key={emo} className="emotion-card">
              <div className="emotion-header">
                <div className="emotion-icon">
                  <i 
                    className={emotionIcons[emo]} 
                    style={{ color: emotionColors[emo] }}
                  ></i>
                </div>
                <div className="emotion-title">
                  <span className="emotion-name">
                    {emo.charAt(0).toUpperCase() + emo.slice(1)}
                  </span>
                  <span className="emotion-percent">{val}%</span>
                </div>
              </div>
              <div className="emotion-bar-container">
                <div className="emo-bar">
                  <div
                    className="emo-fill"
                    style={{ 
                      width: `${val}%`, 
                      backgroundColor: emotionColors[emo],
                      opacity: emo === currentEmotion ? 1 : 0.7,
                      transition: detectionActive ? 'width 1s ease' : 'none'
                    }}
                  ></div>
                </div>
              </div>
              {emo === currentEmotion && (
                <div className="dominant-indicator">
                  <i className="fas fa-star"></i> Current Dominant
                </div>
              )}
            </div>
          ))}
        </div>
        
        {/* Detection Status */}
        <div className="detection-status">
          <div className="status-indicator">
            <div className={`status-circle ${detectionActive ? 'active' : 'inactive'}`}></div>
            <span className="status-text">
              {detectionActive ? 'Live detection active' : 'Static analysis mode'}
            </span>
          </div>
          <div className="update-info">
            {detectionActive && liveDetectionData && (
              <span>Updates every 2 seconds</span>
            )}
            {!detectionActive && (
              <span>Demo mode - updates every 5 seconds</span>
            )}
          </div>
        </div>

        {/* Quick Expression Guide */}
        <div className="expression-guide">
          <h4>Expression Indicators:</h4>
          <div className="guide-grid">
            <div className="guide-item">
              <i className="fas fa-smile happy-guide"></i>
              <span>Happy: Upturned mouth, crow's feet</span>
            </div>
            <div className="guide-item">
              <i className="fas fa-frown sad-guide"></i>
              <span>Sad: Downturned mouth, inner brows raised</span>
            </div>
            <div className="guide-item">
              <i className="fas fa-angry angry-guide"></i>
              <span>Angry: Lowered brows, tightened lips</span>
            </div>
            <div className="guide-item">
              <i className="fas fa-surprise surprised-guide"></i>
              <span>Surprised: Raised brows, wide eyes</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacialEmotionRecognition;