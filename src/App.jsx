import React from 'react';
import Header from './components/Header';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Controls from './components/Controls';
import useActiveSection from './hooks/useActiveSection';
import './styles/tailwind.css';

export const SECTIONS = [
  { id: 'home', icon: 'fas fa-home' },
  { id: 'about', icon: 'fas fa-user' },
  { id: 'portfolio', icon: 'fas fa-briefcase' },
  { id: 'contact', icon: 'fas fa-envelope-open' },
];

function App() {
  const sectionIds = SECTIONS.map((s) => s.id);
  const [activeSection, setActiveSection] = useActiveSection(sectionIds);

  const scrollToSection = (id) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="main-content">
      <Header />
      <About />
      <Portfolio />
      <Contact />
      <Controls
        sections={SECTIONS}
        activeSection={activeSection}
        onSelect={scrollToSection}
      />
    </div>
  );
}

export default App;
