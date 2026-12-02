import React from 'react';
import Header from './components/Header';
import About from './components/About';
import Portfolio from './components/Portfolio';
import Contact from './components/Contact';
import Controls from './components/Controls';
import useActiveSection from './hooks/useActiveSection';
import useRevealOnScroll from './hooks/useRevealOnScroll';
import useSectionSnap from './hooks/useSectionSnap';
import { SECTIONS } from './sections';
import './styles/tailwind.css';

function App() {
  const activeSection = useActiveSection();
  useRevealOnScroll();
  useSectionSnap();

  return (
    <div className="main-content">
      <Header />
      <About />
      <Portfolio />
      <Contact />
      <Controls sections={SECTIONS} activeSection={activeSection} />
    </div>
  );
}

export default App;
