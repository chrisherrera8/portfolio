import React, { useState } from 'react';
import Header from './components/Header';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Controls from './components/Controls';
import './styles/style.css';

function App() {
  const [activeSection, setActiveSection] = useState('home');

  const handleControlClick = (sectionId) => {
    setActiveSection(sectionId);
  };

  return (
    <div className="main-content">
      <Header />
      <main>
        <About />
        <Portfolio />
        <Contact />
      </main>
      <Controls activeSection={activeSection} onControlClick={handleControlClick} />
    </div>
  );
}

export default App;
