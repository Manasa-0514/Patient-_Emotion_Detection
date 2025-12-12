import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import json
import random
from typing import Dict, List, Tuple
import pickle
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

class BehaviorPredictor:
    """Simulated AI model for behavior prediction"""
    
    def __init__(self):
        # Initialize model parameters
        self.emotion_labels = ['neutral', 'happy', 'sad', 'angry', 'fear', 'surprise']
        self.behavior_states = ['calm', 'anxious', 'agitated', 'aggressive']
        
        # Simulated trained model weights
        self.video_weights = np.random.randn(6, 4)  # 6 emotions to 4 behaviors
        self.audio_weights = np.random.randn(5, 4)  # 5 audio features to 4 behaviors
        self.fusion_weights = np.random.randn(9, 4)  # Combined features
        
    def extract_video_features(self, frame_data: np.ndarray) -> Dict:
        """Simulate facial emotion recognition"""
        # In reality, this would use CNN or Vision Transformer
        features = {
            'face_detected': True,
            'emotion_distribution': {
                'neutral': random.uniform(0.3, 0.8),
                'happy': random.uniform(0.0, 0.3),
                'sad': random.uniform(0.0, 0.2),
                'angry': random.uniform(0.0, 0.15),
                'fear': random.uniform(0.0, 0.1),
                'surprise': random.uniform(0.0, 0.05)
            },
            'facial_landmarks': random.randint(68, 72),
            'eye_contact': random.uniform(0.0, 1.0),
            'head_pose': {
                'pitch': random.uniform(-30, 30),
                'yaw': random.uniform(-45, 45),
                'roll': random.uniform(-15, 15)
            }
        }
        
        # Normalize emotion distribution
        total = sum(features['emotion_distribution'].values())
        for key in features['emotion_distribution']:
            features['emotion_distribution'][key] /= total
        
        return features
    
    def extract_audio_features(self, audio_data: np.ndarray) -> Dict:
        """Simulate speech sentiment analysis"""
        features = {
            'pitch': random.uniform(80, 300),
            'intensity': random.uniform(40, 100),
            'speech_rate': random.uniform(100, 250),
            'jitter': random.uniform(0.001, 0.02),
            'shimmer': random.uniform(0.01, 0.1),
            'sentiment': random.uniform(-1.0, 1.0),
            'loudness_variation': random.uniform(0.1, 0.5)
        }
        return features
    
    def predict_behavior(self, video_features: Dict, audio_features: Dict) -> Dict:
        """Fuse multimodal features and predict behavior"""
        
        # Prepare feature vectors
        emotion_vector = np.array([
            video_features['emotion_distribution']['neutral'],
            video_features['emotion_distribution']['happy'],
            video_features['emotion_distribution']['sad'],
            video_features['emotion_distribution']['angry'],
            video_features['emotion_distribution']['fear'],
            video_features['emotion_distribution']['surprise']
        ])
        
        audio_vector = np.array([
            audio_features['pitch'] / 300,
            audio_features['intensity'] / 100,
            audio_features['speech_rate'] / 250,
            audio_features['jitter'] * 100,
            audio_features['sentiment']
        ])
        
        # Combine features
        combined_features = np.concatenate([emotion_vector, audio_vector])
        
        # Simulate prediction (in reality, use trained model)
        video_risk = self._calculate_video_risk(emotion_vector)
        audio_risk = self._calculate_audio_risk(audio_vector)
        
        # Fusion (weighted average)
        fusion_weights = [0.6, 0.4]  # Video weight, Audio weight
        fused_risk = video_risk * fusion_weights[0] + audio_risk * fusion_weights[1]
        
        # Determine behavior state
        if fused_risk < 30:
            behavior_state = 'calm'
        elif fused_risk < 50:
            behavior_state = 'anxious'
        elif fused_risk < 70:
            behavior_state = 'agitated'
        else:
            behavior_state = 'aggressive'
        
        # Calculate confidence
        confidence = min(100, max(50, 100 - abs(video_risk - audio_risk)))
        
        return {
            'risk_score': round(fused_risk, 2),
            'behavior_state': behavior_state,
            'video_risk': round(video_risk, 2),
            'audio_risk': round(audio_risk, 2),
            'fusion_confidence': round(confidence, 2),
            'timestamp': datetime.now().isoformat(),
            'emotion_breakdown': video_features['emotion_distribution'],
            'audio_metrics': audio_features
        }
    
    def _calculate_video_risk(self, emotion_vector: np.ndarray) -> float:
        """Calculate risk from video features"""
        # Higher weights for negative emotions
        weights = np.array([0.1, -0.2, 0.3, 0.8, 0.6, 0.2])
        risk = np.dot(emotion_vector, weights) * 100
        return min(100, max(0, 50 + risk))
    
    def _calculate_audio_risk(self, audio_vector: np.ndarray) -> float:
        """Calculate risk from audio features"""
        # Higher pitch, intensity, and negative sentiment increase risk
        weights = np.array([0.4, 0.3, 0.2, 0.5, -0.8])  # Negative weight for sentiment
        risk = np.dot(audio_vector, weights) * 100
        return min(100, max(0, 50 + risk))
    
    def generate_trend_data(self, hours: int = 24) -> List[Dict]:
        """Generate 24-hour behavior trend data"""
        trends = []
        base_time = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        
        for hour in range(hours):
            time_point = base_time + timedelta(hours=hour)
            
            # Simulate circadian rhythm in behavior
            hour_factor = np.sin(hour * np.pi / 12)  # Peak around afternoon
            
            trends.append({
                'timestamp': time_point.isoformat(),
                'calm': max(0, min(100, 60 + 20 * hour_factor + random.uniform(-10, 10))),
                'anxious': max(0, min(100, 20 - 10 * hour_factor + random.uniform(-5, 5))),
                'agitated': max(0, min(100, 15 + 5 * hour_factor + random.uniform(-3, 3))),
                'aggressive': max(0, min(100, 5 + 2 * hour_factor + random.uniform(-2, 2)))
            })
        
        return trends
    
    def simulate_real_time_data(self, patient_count: int = 6) -> List[Dict]:
        """Generate simulated real-time patient data"""
        patients = []
        
        for i in range(patient_count):
            # Generate simulated features
            video_features = self.extract_video_features(np.random.randn(128, 128, 3))
            audio_features = self.extract_audio_features(np.random.randn(16000))
            
            # Predict behavior
            prediction = self.predict_behavior(video_features, audio_features)
            
            patient = {
                'id': i + 1,
                'name': f'Patient {chr(65 + i)}',
                'room': f'10{chr(65 + i)}',
                **prediction,
                'last_update': datetime.now().isoformat()
            }
            
            patients.append(patient)
        
        return patients


# API Server for AI Model
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

predictor = BehaviorPredictor()

@app.route('/api/ai/predict', methods=['POST'])
def predict():
    """Endpoint for AI predictions"""
    try:
        data = request.json
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Extract features from request
        video_data = data.get('video_data', {})
        audio_data = data.get('audio_data', {})
        
        # If no data provided, generate simulated features
        if not video_data:
            video_features = predictor.extract_video_features(np.random.randn(128, 128, 3))
        else:
            video_features = video_data
        
        if not audio_data:
            audio_features = predictor.extract_audio_features(np.random.randn(16000))
        else:
            audio_features = audio_data
        
        # Make prediction
        result = predictor.predict_behavior(video_features, audio_features)
        
        return jsonify({
            'success': True,
            'prediction': result,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/trends', methods=['GET'])
def get_trends():
    """Get behavior trend data"""
    try:
        hours = request.args.get('hours', default=24, type=int)
        trends = predictor.generate_trend_data(hours)
        
        return jsonify({
            'success': True,
            'trends': trends,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/ai/patients', methods=['GET'])
def get_patients():
    """Get simulated patient data"""
    try:
        count = request.args.get('count', default=6, type=int)
        patients = predictor.simulate_real_time_data(count)
        
        return jsonify({
            'success': True,
            'patients': patients,
            'count': len(patients)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("BehaviorGuard AI Model Server Starting...")
    print("Available endpoints:")
    print("  POST /api/ai/predict  - Get behavior prediction")
    print("  GET  /api/ai/trends   - Get behavior trends")
    print("  GET  /api/ai/patients - Get simulated patient data")
    
    app.run(host='0.0.0.0', port=5000, debug=True)