import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Skills from './pages/Skills';
import Recommendations from './pages/Recommendations';
import SwapRequests from './pages/SwapRequests';
import Sessions from './pages/Sessions';
import Chat from './pages/Chat';
import Reviews from './pages/Reviews';
import Leaderboard from './pages/Leaderboard';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/skills" element={<ProtectedRoute><Skills /></ProtectedRoute>} />
        <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
        <Route path="/swap-requests" element={<ProtectedRoute><SwapRequests /></ProtectedRoute>} />
        <Route path="/sessions" element={<ProtectedRoute><Sessions /></ProtectedRoute>} />
        <Route path="/chat/:sessionId/:partnerId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/reviews/:sessionId/:partnerId" element={<ProtectedRoute><Reviews /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />

        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  );
}
