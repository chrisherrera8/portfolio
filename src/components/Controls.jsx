import React from 'react';

const Controls = ({ sections, activeSection }) => (
  <nav className="controls" aria-label="Sections">
    {sections.map(({ id, label, icon }) => (
      <a
        key={id}
        href={`#${id}`}
        aria-label={label}
        aria-current={activeSection === id ? 'location' : undefined}
        className={`control control-${id} ${activeSection === id ? 'active-btn' : ''}`}
      >
        <i className={icon}></i>
      </a>
    ))}
  </nav>
);

export default Controls;
