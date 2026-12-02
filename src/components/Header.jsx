import React from 'react';
import resume from './static_files/Resume.pdf';
import meImage from './img/me.png';

const Header = () => {
  return (
    <header className="section sec1 header active" id="home">
      <div className="header-content">
        <div className="left-header">
          <div className="h-shape"></div>
          <div className="image">
            <img src={meImage} alt="Christian Herrera" />
          </div>
        </div>
        <div className="right-header">
          <h1 className="name">
            Hi, I'm <span>Christian Herrera.</span> A Software developer
          </h1>
          <p>
            I'm passionate about tech and all of its different areas where it's making an impact
            for anyone, this is some of the work I've been part of in the past few years, I hope to add more
            as I work on personal projects in the future :)
          </p>
          <div className="btn-container">
            <a href={resume} download className="main-btn">
              <span className="btn-text">Download Resume</span>
              <span className="btn-icon"><i className="fas fa-download"></i></span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
