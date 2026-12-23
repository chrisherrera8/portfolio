import React, { useState } from 'react';
import TypedTitle from './TypedTitle';
import TvStaticImage from './TvStaticImage';
import CvModal from './CvModal';
import meImage from './img/me.png';

const Header = () => {
  const [cvOpen, setCvOpen] = useState(false);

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
            <button type="button" className="main-btn" aria-haspopup="dialog" onClick={() => setCvOpen(true)}>
              <span className="btn-text">View CV</span>
              <span className="btn-icon"><i className="fas fa-file-alt"></i></span>
            </button>
          </div>
        </div>
      </div>
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </header>
  );
};

export default Header;
