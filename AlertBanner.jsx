import React from 'react';
import './AlertBanner.css';

const AlertBanner = ({ patient, room, message, time, onDismiss }) => {
  return (
    <div className="alert-banner">
      <div className="alert-content">
        <div className="alert-icon">⚠️</div>
        <div className="alert-text">
          <h3>CRITICAL ALERT</h3>
          <p>
            <span className="patient-name">{patient}</span> in <span className="room-number">Room {room}</span> — {message}
          </p>
          <span className="alert-time">{time}</span>
        </div>
      </div>
      <button className="dismiss-btn" onClick={onDismiss}>×</button>
    </div>
  );
};

export default AlertBanner;