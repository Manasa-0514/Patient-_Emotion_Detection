// // Dashboard.jsx
// import React, { useState, useEffect } from 'react';
// import SpeechSentimentAnalysis from '../components/SpeechSentimentAnalysis';
// import PatientCard from '../components/PatientCard';
// // import LiveDetection from '../components/LiveDetection';
// import FusionAnalysis from '../components/FusionAnalysis';
// import AlertBanner from '../components/AlertBanner';
// import StatsOverview from '../components/StatsOverview';
// import TrendChart from '../components/TrendChart';
// // import FacialEmotionRecognition from '../components/FacialEmotionRecognition';

// import '../styles/App.css';

// const Dashboard = () => {
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [alertVisible, setAlertVisible] = useState(true);
//   const [patients, setPatients] = useState([]);
//   const [speechData, setSpeechData] = useState(null);
//   const [fusionData, setFusionData] = useState(null);
//   const [facialData, setFacialData] = useState(null);

//   // // --- Expanded mock patient data ---
//   // const mockPatients = [
//   //   {
//   //     id: 1,
//   //     name: "Emily K. Johnson",
//   //     room: "Room 108",
//   //     age: 34,
//   //     diagnosis: "Anxiety Disorder",
//   //     riskScore: 74,
//   //     currentStatus: "Aggressive",
//   //     lastUpdate: "20:51:49",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 45 },
//   //       { name: "Happy", percentage: 10 },
//   //       { name: "Sad", percentage: 8 },
//   //       { name: "Angry", percentage: 25 },
//   //       { name: "Fear", percentage: 10 },
//   //       { name: "Surprise", percentage: 2 }
//   //     ],
//   //     videoRisk: 35,
//   //     audioRisk: 28,
//   //     trends: "Escalating",
//   //     medication: "Lorazepam 1mg",
//   //     heartRate: 112,
//   //     bloodPressure: "138/92",
//   //     notes: "Displaying increased agitation during group sessions"
//   //   },
//   //   {
//   //     id: 2,
//   //     name: "Michael R. Thompson",
//   //     room: "Room 105",
//   //     age: 42,
//   //     diagnosis: "Bipolar Disorder",
//   //     riskScore: 49,
//   //     currentStatus: "Agitated",
//   //     lastUpdate: "20:51:49",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 35 },
//   //       { name: "Happy", percentage: 20 },
//   //       { name: "Sad", percentage: 15 },
//   //       { name: "Angry", percentage: 18 },
//   //       { name: "Fear", percentage: 8 },
//   //       { name: "Surprise", percentage: 4 }
//   //     ],
//   //     videoRisk: 32,
//   //     audioRisk: 24,
//   //     trends: "Stable",
//   //     medication: "Lithium 600mg",
//   //     heartRate: 98,
//   //     bloodPressure: "124/82",
//   //     notes: "Responding well to medication adjustments"
//   //   },
//   //   {
//   //     id: 3,
//   //     name: "Sarah M. Chen",
//   //     room: "Room 102",
//   //     age: 28,
//   //     diagnosis: "Major Depressive Disorder",
//   //     riskScore: 42,
//   //     currentStatus: "Anxious",
//   //     lastUpdate: "20:51:49",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 40 },
//   //       { name: "Happy", percentage: 8 },
//   //       { name: "Sad", percentage: 32 },
//   //       { name: "Angry", percentage: 5 },
//   //       { name: "Fear", percentage: 12 },
//   //       { name: "Surprise", percentage: 3 }
//   //     ],
//   //     videoRisk: 22,
//   //     audioRisk: 28,
//   //     trends: "Improving",
//   //     medication: "Sertraline 100mg",
//   //     heartRate: 86,
//   //     bloodPressure: "118/76",
//   //     notes: "Engaging in therapy sessions"
//   //   },
//   //   {
//   //     id: 4,
//   //     name: "David L. Wilson",
//   //     room: "Room 110",
//   //     age: 52,
//   //     diagnosis: "PTSD",
//   //     riskScore: 68,
//   //     currentStatus: "High Alert",
//   //     lastUpdate: "20:48:32",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 30 },
//   //       { name: "Happy", percentage: 5 },
//   //       { name: "Sad", percentage: 15 },
//   //       { name: "Angry", percentage: 20 },
//   //       { name: "Fear", percentage: 25 },
//   //       { name: "Surprise", percentage: 5 }
//   //     ],
//   //     videoRisk: 40,
//   //     audioRisk: 35,
//   //     trends: "Escalating",
//   //     medication: "Prazosin 2mg",
//   //     heartRate: 124,
//   //     bloodPressure: "142/96",
//   //     notes: "Nighttime episodes increasing"
//   //   },
//   //   {
//   //     id: 5,
//   //     name: "Jennifer A. Rodriguez",
//   //     room: "Room 115",
//   //     age: 39,
//   //     diagnosis: "Borderline Personality Disorder",
//   //     riskScore: 58,
//   //     currentStatus: "Unstable",
//   //     lastUpdate: "20:45:18",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 25 },
//   //       { name: "Happy", percentage: 15 },
//   //       { name: "Sad", percentage: 30 },
//   //       { name: "Angry", percentage: 20 },
//   //       { name: "Fear", percentage: 8 },
//   //       { name: "Surprise", percentage: 2 }
//   //     ],
//   //     videoRisk: 28,
//   //     audioRisk: 32,
//   //     trends: "Volatile",
//   //     medication: "Lamotrigine 100mg",
//   //     heartRate: 104,
//   //     bloodPressure: "128/84",
//   //     notes: "Requires constant monitoring"
//   //   },
//   //   {
//   //     id: 6,
//   //     name: "Robert K. Davis",
//   //     room: "Room 120",
//   //     age: 61,
//   //     diagnosis: "Schizophrenia",
//   //     riskScore: 82,
//   //     currentStatus: "Critical",
//   //     lastUpdate: "20:42:05",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 20 },
//   //       { name: "Happy", percentage: 2 },
//   //       { name: "Sad", percentage: 18 },
//   //       { name: "Angry", percentage: 35 },
//   //       { name: "Fear", percentage: 20 },
//   //       { name: "Surprise", percentage: 5 }
//   //     ],
//   //     videoRisk: 45,
//   //     audioRisk: 38,
//   //     trends: "Deteriorating",
//   //     medication: "Clozapine 300mg",
//   //     heartRate: 132,
//   //     bloodPressure: "148/102",
//   //     notes: "Isolation recommended"
//   //   },
//   //   {
//   //     id: 7,
//   //     name: "Lisa P. Miller",
//   //     room: "Room 118",
//   //     age: 47,
//   //     diagnosis: "OCD with Anxiety",
//   //     riskScore: 35,
//   //     currentStatus: "Calm",
//   //     lastUpdate: "20:50:12",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 60 },
//   //       { name: "Happy", percentage: 12 },
//   //       { name: "Sad", percentage: 10 },
//   //       { name: "Angry", percentage: 5 },
//   //       { name: "Fear", percentage: 10 },
//   //       { name: "Surprise", percentage: 3 }
//   //     ],
//   //     videoRisk: 18,
//   //     audioRisk: 15,
//   //     trends: "Stable",
//   //     medication: "Fluoxetine 40mg",
//   //     heartRate: 78,
//   //     bloodPressure: "116/74",
//   //     notes: "Responding well to CBT"
//   //   },
//   //   {
//   //     id: 8,
//   //     name: "Thomas J. Anderson",
//   //     room: "Room 125",
//   //     age: 31,
//   //     diagnosis: "Substance Withdrawal",
//   //     riskScore: 76,
//   //     currentStatus: "Aggressive",
//   //     lastUpdate: "20:47:30",
//   //     emotions: [
//   //       { name: "Neutral", percentage: 15 },
//   //       { name: "Happy", percentage: 5 },
//   //       { name: "Sad", percentage: 20 },
//   //       { name: "Angry", percentage: 40 },
//   //       { name: "Fear", percentage: 15 },
//   //       { name: "Surprise", percentage: 5 }
//   //     ],
//   //     videoRisk: 42,
//   //     audioRisk: 36,
//   //     trends: "Critical",
//   //     medication: "Clonidine 0.1mg",
//   //     heartRate: 136,
//   //     bloodPressure: "152/98",
//   //     notes: "In detox protocol"
//   //   }
//   // ];

//   // // --- useEffect for patient data and clock ---
//   // useEffect(() => {
//   //   setPatients(mockPatients);

//   //   const timer = setInterval(() => {
//   //     setCurrentTime(new Date());
//   //   }, 1000);

//   //   return () => clearInterval(timer);
//   // }, []);

//   // // Function to handle updating existing patients
//   // const handleUpdatePatient = (updatedPatient) => {
//   //   setPatients(prev => prev.map(p => 
//   //     p.id === updatedPatient.id ? updatedPatient : p
//   //   ));
//   // };

//   // // Function to handle speech data updates
//   // const handleSpeechDataUpdate = (data) => {
//   //   setSpeechData(data);
    
//   //   // Update patient data based on speech analysis if needed
//   //   if (data && data.patientId) {
//   //     const updatedPatients = patients.map(patient => {
//   //       if (patient.id === data.patientId) {
//   //         return {
//   //           ...patient,
//   //           audioRisk: data.audioRisk || patient.audioRisk,
//   //           emotions: data.emotions || patient.emotions,
//   //           lastUpdate: new Date().toLocaleTimeString('en-US', {
//   //             hour12: false,
//   //             hour: '2-digit',
//   //             minute: '2-digit',
//   //             second: '2-digit'
//   //           })
//   //         };
//   //       }
//   //       return patient;
//   //     });
//   //     setPatients(updatedPatients);
//   //   }
//   // };

//   // Function to handle fusion data updates
//   // const handleFusionDataUpdate = (data) => {
//   //   setFusionData(data);
    
//   //   // Update fusion data for all patients if needed
//   //   if (data && data.overallFusedRisk) {
//   //     const updatedPatients = patients.map(patient => ({
//   //       ...patient,
//   //       riskScore: Math.round((patient.riskScore + data.overallFusedRisk) / 2)
//   //     }));
//   //     setPatients(updatedPatients);
//   //   }
//   // };

//   // // Function to handle facial emotion data updates
//   // const handleFacialDataUpdate = (data) => {
//   //   setFacialData(data);
    
//   //   // Update patient data based on facial analysis if needed
//   //   if (data && data.patientId) {
//   //     const updatedPatients = patients.map(patient => {
//   //       if (patient.id === data.patientId) {
//   //         return {
//   //           ...patient,
//   //           videoRisk: data.videoRisk || patient.videoRisk,
//   //           emotions: data.emotions || patient.emotions,
//   //           lastUpdate: new Date().toLocaleTimeString('en-US', {
//   //             hour12: false,
//   //             hour: '2-digit',
//   //             minute: '2-digit',
//   //             second: '2-digit'
//   //           })
//   //         };
//   //       }
//   //       return patient;
//   //     });
//   //     setPatients(updatedPatients);
//   //   }
//   // };

//   // const formatTime = (date) => {
//   //   return date.toLocaleTimeString('en-US', {
//   //     hour12: false,
//   //     hour: '2-digit',
//   //     minute: '2-digit',
//   //     second: '2-digit'
//   //   });
//   // };

//   // // Calculate average risk
//   // const calculateAverageRisk = () => {
//   //   if (patients.length === 0) return 'Low';
//   //   const avgScore = patients.reduce((sum, patient) => sum + patient.riskScore, 0) / patients.length;
//   //   if (avgScore >= 70) return 'High';
//   //   if (avgScore >= 40) return 'Moderate';
//   //   return 'Low';
//   // };

//   // // Calculate aggregated fusion data for components
//   // const calculateFusionData = () => {
//   //   if (patients.length === 0) {
//   //     return {
//   //       confidence: 94,
//   //       video: 25,
//   //       audio: 18,
//   //       fused: 22,
//   //       overallFusedRisk: 22
//   //     };
//   //   }

//     // Calculate average video and audio risks
//   //   const avgVideoRisk = Math.round(
//   //     patients.reduce((sum, p) => sum + (p.videoRisk || 0), 0) / patients.length
//   //   );
//   //   const avgAudioRisk = Math.round(
//   //     patients.reduce((sum, p) => sum + (p.audioRisk || 0), 0) / patients.length
//   //   );
    
//   //   // Calculate overall fused risk
//   //   const overallFusedRisk = Math.round((avgVideoRisk + avgAudioRisk) / 2);
    
//   //   // Calculate confidence based on data consistency
//   //   const riskSpread = Math.abs(avgVideoRisk - avgAudioRisk);
//   //   const confidence = Math.max(60, 100 - riskSpread * 2);

//   //   return {
//   //     confidence,
//   //     video: avgVideoRisk,
//   //     audio: avgAudioRisk,
//   //     fused: overallFusedRisk,
//   //     overallFusedRisk,
//   //     patients
//   //   };
//   // };

//   // const fusionAnalysisData = calculateFusionData();

//   return (
//     <div className="app-container">
//       {/* Header */}
//       <header className="header">
//         <div className="logo-section">
//           <div className="logo">BG</div>
//           <div className="system-title">
//             <h1>BehaviorGuard AI</h1>
//             <p>Patient Monitoring System</p>
//           </div>
//         </div>

//         <div className="header-controls">
//           <div className="time-display">{formatTime(currentTime)}</div>
//           <div className="patient-count">
//             <span className="count-number">{patients.length}</span>
//             <span className="count-label">Active Patients</span>
//           </div>
//         </div>
//       </header>

//       {/* Alert Banner */}
//       <AlertBanner 
//         visible={alertVisible}
//         onDismiss={() => setAlertVisible(false)}
//       />

//       {/* Main Dashboard */}
//       <main className="dashboard">
//         {/* LEFT PANEL */}
//         <div className="left-panel">
//           <StatsOverview patients={patients} />

//           <div className="panel-section">
//             <div className="section-title">
//               <h2>Patient Monitoring</h2>
//               <div className="average-risk">
//                 <span className="avg-risk-label">Avg Risk:</span>
//                 <span className={`avg-risk-value ${calculateAverageRisk().toLowerCase()}`}>
//                   {calculateAverageRisk()}
//                 </span>
//                 <span className="active-count">{patients.length} active</span>
//               </div>
//             </div>

//             <div className="patient-grid">
//               {patients.map(patient => (
//                 <PatientCard 
//                   key={patient.id} 
//                   patient={patient} 
//                   onUpdatePatient={handleUpdatePatient}
//                 />
//               ))}
//             </div>
//           </div>
//         </div>

//         {/* RIGHT PANEL */}
//         <div className="right-panel">
//           {/* Facial Emotion Recognition - Moved to right panel only
//           <div className="panel-section">
//             <div className="section-title">
//               <h2>Facial Emotion Recognition</h2>
//               <div className="analysis-subtitle">Real-time facial analysis</div>
//             </div>
//             <div className="analysis-container">
//               <FacialEmotionRecognition 
//                 onDataUpdate={handleFacialDataUpdate}
//                 patients={patients}
//               />
//             </div>
//           </div> */}

//           {/* Live Detection
//           <div className="panel-section">
//             <LiveDetection 
//               onDataUpdate={(data) => {
//                 // Handle live detection data updates
//                 console.log('Live detection data:', data);
//               }}
//             />
//           </div> */}

//           {/* Fusion Analysis */}
//           <div className="panel-section">
//             <FusionAnalysis 
//               fusionData={fusionAnalysisData}
//               onDataUpdate={handleFusionDataUpdate}
//             />
//           </div>

//           {/* Speech Sentiment Analysis */}
//           <div className="panel-section">
//             <div className="section-title">
//               <h2>Speech Sentiment Analysis</h2>
//               <div className="analysis-subtitle">Real-time Audio Processing</div>
//             </div>
//             <div className="analysis-container">
//               <SpeechSentimentAnalysis 
//                 onDataUpdate={handleSpeechDataUpdate}
//                 patients={patients}
//               />
//             </div>
//           </div>

//           {/* Behavior Trends */}
//           <div className="panel-section">
//             <div className="section-title">
//               <h2>24-Hour Behavior Trends</h2>
//               <div className="trends-subtitle">All patients aggregated</div>
//             </div>
//             <div className="chart-container">
//               <TrendChart patients={patients} />
//             </div>
//           </div>
//         </div>
//       </main>
//     </div>/

//   );
// };

// export default Dashboard;


// Dashboard.jsx
import React, { useState, useEffect } from 'react';
import SpeechSentimentAnalysis from '../components/SpeechSentimentAnalysis';
// import AlertBanner from '../components/AlertBanner';
import '../styles/App.css';

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alertVisible, setAlertVisible] = useState(true);
  const [patients, setPatients] = useState([]);
  const [speechData, setSpeechData] = useState(null);

  // Clock update
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  // Handle speech data updates
  const handleSpeechDataUpdate = (data) => {
    setSpeechData(data);
    
    // Update patient audio info if needed
    if (data && data.patientId) {
      setPatients(prev =>
        prev.map(patient =>
          patient.id === data.patientId
            ? { ...patient, audioRisk: data.audioRisk || patient.audioRisk, emotions: data.emotions || patient.emotions }
            : patient
        )
      );
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo-section">
          <div className="logo">BG</div>
          <div className="system-title">
            <h1>BehaviorGuard AI</h1>
            <p>Patient Monitoring System</p>
          </div>
        </div>

        <div className="header-controls">
          <div className="time-display">{formatTime(currentTime)}</div>
          <div className="patient-count">
            <span className="count-number">{patients.length}</span>
            <span className="count-label">Active Patients</span>
          </div>
        </div>
      </header>

      {/* Alert Banner
      <AlertBanner 
        visible={alertVisible}
        onDismiss={() => setAlertVisible(false)}
      /> */}

      {/* Main Dashboard */}
      {/* <main className="dashboard"> */}
        {/* <div className="right-panel"> */}
          {/* Speech Sentiment Analysis */}
          <div className="panel-section">
            <div className="section-title">
              <h2>Speech Sentiment Analysis</h2>
              <div className="analysis-subtitle">Real-time Audio Processing</div>
            </div>
            <div className="analysis-container">
              <SpeechSentimentAnalysis 
                onDataUpdate={handleSpeechDataUpdate}
                patients={patients}
              />
            </div>
          </div>
        </div>
      // </main>
    // </div>
  );
};

export default Dashboard;

