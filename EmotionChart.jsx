import React from 'react';
import './EmotionChart.css';

const EmotionChart = ({ emotions = {} }) => {
  const emotionColors = {
    neutral: '#4facfe',
    happy: '#1dd1a1',
    sad: '#54a0ff',
    angry: '#ff6b6b',
    fear: '#ff9ff3',
    surprise: '#feca57'
  };

  const emotionLabels = {
    neutral: 'Neutral',
    happy: 'Happy',
    sad: 'Sad',
    angry: 'Angry',
    fear: 'Fear',
    surprise: 'Surprise'
  };

  // If no emotions, show a message
  if (Object.keys(emotions).length === 0) {
    return <div className="emotion-chart"><h2>No emotion data available</h2></div>;
  }

  return (
    <div className="emotion-chart">
      <h2>Facial Emotion Recognition</h2>
      <div className="emotions-container">
        {Object.entries(emotions).map(([emotion, value]) => (
          <div key={emotion} className="emotion-item">
            <div className="emotion-label">
              <span className="emotion-dot" style={{ background: emotionColors[emotion] }}></span>
              <span className="emotion-name">{emotionLabels[emotion]}</span>
            </div>
            <div className="emotion-bar-container">
              <div className="emotion-bar">
                <div
                  className="emotion-fill"
                  style={{
                    width: `${value}%`,
                    background: emotionColors[emotion]
                  }}
                ></div>
              </div>
              <span className="emotion-value">{value}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EmotionChart;
