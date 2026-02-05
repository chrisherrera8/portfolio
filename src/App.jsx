import React from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Header from './components/Header';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Controls from './components/Controls';
import './styles/style.css';

function AppContent() {
  const location = useLocation();
  
  // Map routes to section paths
  const getSectionFromPath = () => {
    const path = location.pathname.replace('/', '') || 'home';
    return path === '' ? 'home' : path;
  };

  const currentSection = getSectionFromPath();

  return (
    <div className="main-content">
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Header />} />
        <Route path="/about" element={<About />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/contact" element={<Contact />} />
      </Routes>
      <Controls activeSection={currentSection} />
    </div>
  );
}

function App() {
  // Use /portfolio basename only in production (GitHub Pages)
  // Use / basename in development (localhost)
  const basename = process.env.NODE_ENV === 'production' ? '/portfolio' : '/';
  
  return (
    <BrowserRouter basename={basename}>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
