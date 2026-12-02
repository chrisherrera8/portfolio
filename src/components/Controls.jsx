import React from 'react';

const Controls = ({ sections, activeSection, onSelect }) => (
  <nav className="controls" aria-label="Sections">
    {sections.map(({ id, icon }) => (
      <a
        key={id}
        href={`#${id}`}
        aria-label={id}
        aria-current={activeSection === id ? 'true' : undefined}
        className={`control control-${id} ${activeSection === id ? 'active-btn' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          onSelect(id);
        }}
      >
        <i className={icon}></i>
      </a>
    ))}
  </nav>
);

export default Controls;
