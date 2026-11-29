import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';

import { LandingPage } from './pages/LandingPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { ModuleSelectionPage } from './pages/ModuleSelectionPage.jsx';
import { CropDiseasePage } from './pages/CropDiseasePage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { SoilUploadPage } from './pages/SoilUploadPage.jsx';
import { SoilVerifyPage } from './pages/SoilVerifyPage.jsx';
import { CropRecommendationPage } from './pages/CropRecommendationPage.jsx';
import { XAIExplanationPage } from './pages/XAIExplanationPage.jsx';
import { WeatherPage } from './pages/WeatherPage.jsx';
import { MarketAnalysisPage } from './pages/MarketAnalysisPage.jsx';
import { ProfitAnalysisPage } from './pages/ProfitAnalysisPage.jsx';
import { IrrigationPage } from './pages/IrrigationPage.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';
import { HistoryDetailPage } from './pages/HistoryDetailPage.jsx';
import { ProfilePage } from './pages/ProfilePage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';
import { VoiceAssistantWidget } from './components/voice/VoiceAssistantWidget.jsx';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Post-Login Routes */}
        <Route path="/modules" element={
          <ProtectedRoute>
            <ModuleSelectionPage />
          </ProtectedRoute>
        } />
        
        <Route path="/pest-detection" element={
          <ProtectedRoute>
            <CropDiseasePage />
          </ProtectedRoute>
        } />
        <Route path="/disease" element={
          <ProtectedRoute>
            <CropDiseasePage />
          </ProtectedRoute>
        } />

        {/* AgriSense Smart Farming Module Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/soil" element={
          <ProtectedRoute>
            <SoilUploadPage />
          </ProtectedRoute>
        } />
        <Route path="/soil/verify/:reportId" element={
          <ProtectedRoute>
            <SoilVerifyPage />
          </ProtectedRoute>
        } />
        <Route path="/crop" element={
          <ProtectedRoute>
            <CropRecommendationPage />
          </ProtectedRoute>
        } />
        <Route path="/crop/explain/:analysisId" element={
          <ProtectedRoute>
            <XAIExplanationPage />
          </ProtectedRoute>
        } />
        <Route path="/weather" element={
          <ProtectedRoute>
            <WeatherPage />
          </ProtectedRoute>
        } />
        <Route path="/market" element={
          <ProtectedRoute>
            <MarketAnalysisPage />
          </ProtectedRoute>
        } />
        <Route path="/profit" element={
          <ProtectedRoute>
            <ProfitAnalysisPage />
          </ProtectedRoute>
        } />
        <Route path="/irrigation" element={
          <ProtectedRoute>
            <IrrigationPage />
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute>
            <HistoryPage />
          </ProtectedRoute>
        } />
        <Route path="/history/:id" element={
          <ProtectedRoute>
            <HistoryDetailPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        } />

        {/* Catch-all fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global AI Bilingual Voice Assistant */}
      <VoiceAssistantWidget />
    </>
  );
}
