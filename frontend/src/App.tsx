import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import StartPage from './components/StartPage';
import TestPage from './components/TestPage';
import ResultPage from './components/ResultPage';
import ProfilePage from './components/ProfilePage';
import AdminPage from './components/AdminPage';
import Layout from './components/Layout';
import { LanguageProvider } from './contexts/LanguageContext';
import './App.css';

import LoginPage from './components/LoginPage';
import StatusPage from './components/StatusPage';

function App() {
  return (
    <LanguageProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<StartPage />} />
            <Route path="/test" element={<TestPage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/profile/:id" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/status" element={<StatusPage />} />
          </Routes>
        </Layout>
      </Router>
    </LanguageProvider>
  );
}

export default App;
