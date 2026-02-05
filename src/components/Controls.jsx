import React from 'react';
import { Link } from 'react-router-dom';
import { getControlClass } from '../utils/sectionManager';

const Controls = ({ activeSection }) => {
  const controls = [
    { id: 'home', icon: 'fas fa-home', path: '/' },
    { id: 'about', icon: 'fas fa-user', path: '/about' },
    { id: 'portfolio', icon: 'fas fa-briefcase', path: '/portfolio' },
    { id: 'contact', icon: 'fas fa-envelope-open', path: '/contact' },
  ];

  return (
    <div className="controls">
      {controls.map((control) => (
        <Link
          key={control.id}
          to={control.path}
          className={`control control-${control.id} ${getControlClass(control.id, activeSection)}`}
          style={{ textDecoration: 'none' }}
        >
          <i className={control.icon}></i>
        </Link>
      ))}
    </div>
  );
};

export default Controls;
