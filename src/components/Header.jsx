import React from 'react';
import TypedTitle from './TypedTitle';
import PointCloudImage from './PointCloudImage';
import resume from './static_files/Resume.pdf';
import meImage from './img/me.png';

const Header = () => {
  return (
    <header className="section sec1 header" id="home">
      <div className="header-content">
        <div className="left-header">
          <PointCloudImage className="image" src={meImage} alt="Christian Herrera" />
        </div>
        <div className="right-header">
          <TypedTitle
            as="h1"
            className="name"
            parts={[
              { text: "Hi, I'm " },
              { text: 'Christian Herrera.', highlight: true },
              { text: ' A Software developer' },
            ]}
          />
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
