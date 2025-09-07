import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { useWeb3 } from './contexts/Web3Context';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CreateSIP from './pages/CreateSIP';
import MySIPs from './pages/MySIPs';
import Rewards from './pages/Rewards';
import Landing from './pages/Landing';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const { isConnected, isLoading } = useWeb3();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Landing />} />
          {isConnected ? (
            <>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/create-sip" element={<CreateSIP />} />
              <Route path="/my-sips" element={<MySIPs />} />
              <Route path="/rewards" element={<Rewards />} />
            </>
          ) : (
            <Route path="*" element={<Landing />} />
          )}
        </Routes>
      </main>
    </div>
  );
}

export default App;
