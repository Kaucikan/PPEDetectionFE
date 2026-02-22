
import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CameraStream from './components/CameraStream';
import FileUpload from './components/FileUpload';
import ViolationLog from './components/ViolationLog';
import { Violation } from './types';
import LiveDetection from "./components/LiveDetection";


const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [violationLogs, setViolationLogs] = useState<Violation[]>([
    {
      id: '1',
      timestamp: '09:45:22',
      type: 'Missing Hard Hat',
      severity: 'High',
      description: 'Person detected near heavy machinery area without head protection.',
      status: 'Resolved'
    },
    {
      id: '2',
      timestamp: '11:20:05',
      type: 'Unzipped Safety Vest',
      severity: 'Low',
      description: 'High-visibility compliance issue on Level 2 floor.',
      status: 'Pending'
    }
  ]);

  const handleNewViolation = (v: Violation) => {
    setViolationLogs(prev => [v, ...prev]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'live':
        return <CameraStream onViolation={handleNewViolation} />;
      case 'upload':
        return <FileUpload />;
      case 'logs':
        return <ViolationLog logs={violationLogs} />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
    
  );
};

export default App;
