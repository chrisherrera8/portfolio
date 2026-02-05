import React from 'react';
import { getControlClass } from '../utils/sectionManager';

const Controls = ({ activeSection, onControlClick }) => {
  const controls = [
    { id: 'home', icon: 'fas fa-home' },
    { id: 'about', icon: 'fas fa-user' },
    { id: 'portfolio', icon: 'fas fa-briefcase' },
    { id: 'contact', icon: 'fas fa-envelope-open' },
  ];

  return (
    <div className="controls">
      {controls.map((control) => (
        <div
          key={control.id}
          className={`control control-${control.id} ${getControlClass(control.id, activeSection)}`}
          onClick={() => onControlClick(control.id)}
        >
          <i className={control.icon}></i>
        </div>
      ))}
    </div>
  );
};

export default Controls;
