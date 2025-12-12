// components/FusionAnalysis.jsx

import React from "react";
import './FusionAnalysis.css';

const FusionAnalysis = ({ fusionData }) => {
  // You can pass fusionData as props like:
  // { confidence: 94, video: 25, audio: 18, fused: 22 }

  const data = fusionData || { confidence: 94, video: 25, audio: 18, fused: 22 };

  const getRiskColor = (value) => {
    if (value >= 70) return '#ef4444'; // high - red
    if (value >= 40) return '#f59e0b'; // medium - orange
    return '#10b981'; // low - green
  };

  return (
    <div className="fusion-analysis-panel">
      <div className="section-title">
        <h2>Fusion Analysis</h2>
      </div>

      <div className="fusion-confidence">
        <div className="confidence-label">Fusion Confidence</div>
        <div 
          className="confidence-value" 
          style={{ color: getRiskColor(data.confidence) }}
        >
          {data.confidence}%
        </div>
      </div>

      <div className="modality-risk">
        {["video", "audio", "fused"].map((modality) => (
          <div key={modality} className="modality-item">
            <div className="modality-label">{modality.charAt(0).toUpperCase() + modality.slice(1)}</div>
            <div 
              className="modality-value" 
              style={{ color: getRiskColor(data[modality]) }}
            >
              {data[modality]}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FusionAnalysis;
