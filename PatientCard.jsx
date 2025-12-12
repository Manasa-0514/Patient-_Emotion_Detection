import React, { useState } from 'react';
import './PatientCard.css';

const PatientCard = ({ patient, onUpdatePatient, onAddPatient, isNewForm = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(isNewForm);
  const [formData, setFormData] = useState(isNewForm ? {
    id: Date.now(),
    name: '',
    room: '',
    age: '',
    diagnosis: '',
    riskScore: 0,
    currentStatus: 'Calm',
    videoRisk: 0,
    audioRisk: 0,
    medication: '',
    heartRate: '',
    bloodPressure: '',
    notes: '',
    emotions: [
      { name: "Neutral", percentage: 50 },
      { name: "Happy", percentage: 20 },
      { name: "Sad", percentage: 10 },
      { name: "Angry", percentage: 10 },
      { name: "Fear", percentage: 5 },
      { name: "Surprise", percentage: 5 }
    ]
  } : patient);

  const getRiskClass = (score) => {
    if (score >= 70) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  };

  const getEmotionClass = (emotion) => {
    return emotion.toLowerCase().replace(/\s+/g, '-');
  };

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' || name === 'riskScore' || name === 'videoRisk' || name === 'audioRisk' || name === 'heartRate' 
        ? parseInt(value) || 0 
        : value
    }));
  };

  const handleEmotionChange = (index, value) => {
    const newEmotions = [...formData.emotions];
    newEmotions[index].percentage = parseInt(value) || 0;
    setFormData(prev => ({ ...prev, emotions: newEmotions }));
  };

  const calculateRiskScore = () => {
    const angryFear = formData.emotions.find(e => e.name === 'Angry')?.percentage || 0;
    const sad = formData.emotions.find(e => e.name === 'Sad')?.percentage || 0;
    const fear = formData.emotions.find(e => e.name === 'Fear')?.percentage || 0;
    
    // Weighted risk calculation
    const emotionRisk = (angryFear * 1.5 + sad * 1.2 + fear * 1.3) / 3;
    const avgRisk = (formData.videoRisk + formData.audioRisk) / 2;
    
    return Math.min(100, Math.round((emotionRisk + avgRisk) / 2));
  };

  const handleSubmit = () => {
    const updatedPatient = {
      ...formData,
      riskScore: calculateRiskScore(),
      lastUpdate: new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    };

    if (isAdding) {
      onAddPatient(updatedPatient);
      setIsAdding(false);
      // Reset form for next patient
      setFormData({
        id: Date.now(),
        name: '',
        room: '',
        age: '',
        diagnosis: '',
        riskScore: 0,
        currentStatus: 'Calm',
        videoRisk: 0,
        audioRisk: 0,
        medication: '',
        heartRate: '',
        bloodPressure: '',
        notes: '',
        emotions: [
          { name: "Neutral", percentage: 50 },
          { name: "Happy", percentage: 20 },
          { name: "Sad", percentage: 10 },
          { name: "Angry", percentage: 10 },
          { name: "Fear", percentage: 5 },
          { name: "Surprise", percentage: 5 }
        ]
      });
    } else {
      onUpdatePatient(updatedPatient);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    if (isAdding) {
      setIsAdding(false);
      if (onAddPatient) onAddPatient(null); // Cancel add
    } else {
      setIsEditing(false);
      setFormData(patient);
    }
  };

  // If it's an add form, show only the form
  if (isAdding) {
    return (
      <div className="patient-card patient-form">
        <div className="patient-header">
          <h3>Add New Patient</h3>
          <button className="close-form-btn" onClick={handleCancel}>×</button>
        </div>
        
        <div className="patient-form-content">
          {/* Basic Info */}
          <div className="form-section">
            <h4>Basic Information</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter patient name"
                />
              </div>
              <div className="form-group">
                <label>Room Number</label>
                <input
                  type="text"
                  name="room"
                  value={formData.room}
                  onChange={handleInputChange}
                  placeholder="e.g., Room 101"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  min="18"
                  max="100"
                />
              </div>
              <div className="form-group">
                <label>Diagnosis</label>
                <select name="diagnosis" value={formData.diagnosis} onChange={handleInputChange}>
                  <option value="">Select Diagnosis</option>
                  <option value="Anxiety Disorder">Anxiety Disorder</option>
                  <option value="Depression">Depression</option>
                  <option value="Bipolar Disorder">Bipolar Disorder</option>
                  <option value="Schizophrenia">Schizophrenia</option>
                  <option value="PTSD">PTSD</option>
                  <option value="OCD">OCD</option>
                  <option value="Borderline Personality">Borderline Personality</option>
                  <option value="Substance Withdrawal">Substance Withdrawal</option>
                </select>
              </div>
            </div>
          </div>

          {/* Current Status & Vitals */}
          <div className="form-section">
            <h4>Current Status & Vitals</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Current Status</label>
                <select name="currentStatus" value={formData.currentStatus} onChange={handleInputChange}>
                  <option value="Calm">Calm</option>
                  <option value="Anxious">Anxious</option>
                  <option value="Agitated">Agitated</option>
                  <option value="Aggressive">Aggressive</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label>Medication</label>
                <input
                  type="text"
                  name="medication"
                  value={formData.medication}
                  onChange={handleInputChange}
                  placeholder="Current medication"
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Heart Rate (BPM)</label>
                <input
                  type="number"
                  name="heartRate"
                  value={formData.heartRate}
                  onChange={handleInputChange}
                  min="40"
                  max="200"
                />
              </div>
              <div className="form-group">
                <label>Blood Pressure</label>
                <input
                  type="text"
                  name="bloodPressure"
                  value={formData.bloodPressure}
                  onChange={handleInputChange}
                  placeholder="e.g., 120/80"
                />
              </div>
            </div>
          </div>

          {/* Emotion Distribution */}
          <div className="form-section">
            <h4>Emotion Distribution (%)</h4>
            {formData.emotions.map((emotion, index) => (
              <div key={index} className="form-row emotion-row">
                <div className="form-group">
                  <label>{emotion.name}</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={emotion.percentage}
                    onChange={(e) => handleEmotionChange(index, e.target.value)}
                    className="emotion-slider"
                  />
                </div>
                <div className="emotion-percentage-display">
                  <span>{emotion.percentage}%</span>
                </div>
              </div>
            ))}
            <div className="form-row">
              <div className="form-group">
                <label>Total: {formData.emotions.reduce((sum, e) => sum + e.percentage, 0)}%</label>
              </div>
            </div>
          </div>

          {/* Analysis Risks */}
          <div className="form-section">
            <h4>Analysis Risks</h4>
            <div className="form-row">
              <div className="form-group">
                <label>Video Analysis Risk</label>
                <div className="risk-input-group">
                  <input
                    type="range"
                    name="videoRisk"
                    min="0"
                    max="100"
                    value={formData.videoRisk}
                    onChange={handleInputChange}
                    className="risk-slider"
                  />
                  <span className="risk-value">{formData.videoRisk}%</span>
                </div>
              </div>
              <div className="form-group">
                <label>Audio Analysis Risk</label>
                <div className="risk-input-group">
                  <input
                    type="range"
                    name="audioRisk"
                    min="0"
                    max="100"
                    value={formData.audioRisk}
                    onChange={handleInputChange}
                    className="risk-slider"
                  />
                  <span className="risk-value">{formData.audioRisk}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="form-section">
            <h4>Clinical Notes</h4>
            <div className="form-group">
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Enter clinical observations and notes..."
                rows="3"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
            <button className="btn-submit" onClick={handleSubmit}>Add Patient</button>
          </div>
        </div>
      </div>
    );
  }

  // If editing, show edit form
  if (isEditing) {
    return (
      <div className={`patient-card patient-edit patient-${getRiskClass(formData.riskScore)}-risk`}>
        <div className="patient-header">
          <h3>Edit Patient: {patient.name}</h3>
          <button className="close-form-btn" onClick={handleCancel}>×</button>
        </div>
        
        <div className="patient-form-content">
          {/* Simplified edit form */}
          <div className="form-section">
            <div className="form-row">
              <div className="form-group">
                <label>Current Status</label>
                <select name="currentStatus" value={formData.currentStatus} onChange={handleInputChange}>
                  <option value="Calm">Calm</option>
                  <option value="Anxious">Anxious</option>
                  <option value="Agitated">Agitated</option>
                  <option value="Aggressive">Aggressive</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Video Risk (%)</label>
                <input
                  type="range"
                  name="videoRisk"
                  min="0"
                  max="100"
                  value={formData.videoRisk}
                  onChange={handleInputChange}
                  className="risk-slider"
                />
                <span className="risk-value">{formData.videoRisk}%</span>
              </div>
              <div className="form-group">
                <label>Audio Risk (%)</label>
                <input
                  type="range"
                  name="audioRisk"
                  min="0"
                  max="100"
                  value={formData.audioRisk}
                  onChange={handleInputChange}
                  className="risk-slider"
                />
                <span className="risk-value">{formData.audioRisk}%</span>
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  placeholder="Update clinical notes..."
                  rows="2"
                />
              </div>
            </div>
          </div>
          
          <div className="form-actions">
            <button className="btn-cancel" onClick={handleCancel}>Cancel</button>
            <button className="btn-submit" onClick={handleSubmit}>Save Changes</button>
          </div>
        </div>
      </div>
    );
  }

  // Normal patient card view
  return (
    <div className={`patient-card patient-${getRiskClass(patient.riskScore)}-risk`}>
      <div className="patient-header">
        <div className="patient-info">
          <div className="patient-main-info">
            <h3>{patient.name}</h3>
            <div className="patient-details">
              <span className="room">{patient.room}</span>
              {patient.age && <span className="age">{patient.age} yrs</span>}
              {patient.diagnosis && <span className="diagnosis">{patient.diagnosis}</span>}
            </div>
          </div>
          <div className="patient-actions">
            <button className="action-btn edit-btn" onClick={() => setIsEditing(true)}>
              <i className="fas fa-edit"></i>
            </button>
          </div>
        </div>
        <div className={`risk-badge risk-${getRiskClass(patient.riskScore)}`}>
          Risk Score: {patient.riskScore}%
        </div>
      </div>
      
      <div className="patient-status">
        <span className={`status-indicator status-${getStatusClass(patient.currentStatus)}`}>
          {patient.currentStatus}
        </span>
        <span className="timestamp">Updated: {patient.lastUpdate}</span>
      </div>
      
      {/* Additional patient details */}
      {patient.medication && (
        <div className="patient-medication">
          <i className="fas fa-pills"></i>
          <span>{patient.medication}</span>
        </div>
      )}
      
      {patient.heartRate && (
        <div className="patient-vitals">
          <div className="vital-item">
            <i className="fas fa-heartbeat"></i>
            <span>{patient.heartRate} BPM</span>
          </div>
          {patient.bloodPressure && (
            <div className="vital-item">
              <i className="fas fa-tachometer-alt"></i>
              <span>{patient.bloodPressure}</span>
            </div>
          )}
        </div>
      )}
      
      <div className="emotion-distribution">
        {patient.emotions.map((emotion, index) => (
          <div key={index} className={`emotion-bar emotion-${getEmotionClass(emotion.name)}`}>
            <span className="emotion-label">{emotion.name}</span>
            <div className="emotion-progress">
              <div 
                className="emotion-fill" 
                style={{ width: `${emotion.percentage}%` }}
              ></div>
            </div>
            <span className="emotion-percentage">{emotion.percentage}%</span>
          </div>
        ))}
      </div>
      
      <div className="analysis-controls">
        <div className="analysis-row">
          <span className="analysis-label">
            <i className="fas fa-video"></i> Video
          </span>
          <span className="analysis-value">{patient.videoRisk}% risk</span>
        </div>
        <div className="analysis-row">
          <span className="analysis-label">
            <i className="fas fa-microphone"></i> Audio
          </span>
          <span className="analysis-value">{patient.audioRisk}% risk</span>
        </div>
      </div>
      
      {patient.notes && (
        <div className="patient-notes">
          <p><strong>Notes:</strong> {patient.notes}</p>
        </div>
      )}
    </div>
  );
};

// Export a separate AddPatientForm component
export const AddPatientForm = ({ onAddPatient }) => {
  return <PatientCard isNewForm={true} onAddPatient={onAddPatient} />;
};

export default PatientCard;