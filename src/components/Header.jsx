import React from 'react';
import TypedTitle from './TypedTitle';
import TvStaticImage from './TvStaticImage';
import resume from './static_files/Resume.pdf';
import meImage from './img/me.png';

const Header = () => {
  return (
    <header className="section sec1 header" id="home">
      <div className="header-content">
        <div className="left-header">
          <TvStaticImage className="image" src={meImage} alt="Christian Herrera" />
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
            Im a software developer based in Los Angeles, CA. I have over 4 years of professional experience 
            building web applications, data pipelines, and kubernetes. Ive owned greenfield projects and have experience 
            maintaining legacy codebases. Ranging from internal dashboards, recommendation systems and AI applications. 
            I have a passion for learning and building new things, and I am always looking for new challenges to tackle.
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
