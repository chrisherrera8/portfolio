import React from 'react';
import resume from './static_files/Resume.pdf';

const AboutItem = ({ largeText, smallText }) => (
  <div className="about-item">
    <div className="about-text">
      <p className="large-text">{largeText}</p>
      <p className="small-text">{smallText}</p>
    </div>
  </div>
);

const ProgressBar = ({ title, percentage, className }) => (
  <div className="progress-bar">
    <p className="prog-title">{title}</p>
    <div className="progress-con">
      <p className="prog-text">{percentage}%</p>
      <div className="progress">
        <span className={className}></span>
      </div>
    </div>
  </div>
);

const About = () => {
  const languages = [
    { title: 'Java', percentage: 90, className: 'java' },
    { title: 'Python', percentage: 90, className: 'python' },
    { title: 'JavaScript', percentage: 75, className: 'js' },
    { title: 'html5', percentage: 80, className: 'html' },
    { title: 'CSS', percentage: 75, className: 'css' },
    { title: 'sql', percentage: 85, className: 'sql' },
    { title: 'C++', percentage: 50, className: 'cpp' },
  ];

  const frameworks = [
    { title: 'Django', percentage: 90, className: 'django' },
    { title: 'React', percentage: 80, className: 'react' },
    { title: 'Spring', percentage: 60, className: 'spring' },
    { title: 'Android Development', percentage: 50, className: 'android' },
  ];

  return (
    <section className="section sec2 about active" id="about">
      <div className="main-title">
        <h2>About <span>me</span></h2>
      </div>
      <div className="about-container">
        <div className="left-about">
          <h4>Info about me</h4>
          <p>
            Hey there! My name is Christian, a software developer based in Los Angeles, CA.
            I've been working on software projects since 2017 when I started taking classes in college. I graduated in 2020 and currently
            I work for an insurance company where I use Django as my web framework to maintain an internal tool app for my team.
          </p>
          <br />
          <p>Welcome to my page!</p>
          <br />
          <div className="btn-container">
            <a href={resume} download className="main-btn">
              <span className="btn-text">Download Resume</span>
              <span className="btn-icon"><i className="fas fa-download"></i></span>
            </a>
          </div>
        </div>
        <div className="right-about">
          <AboutItem largeText="4 years" smallText="Working Experience" />
          <AboutItem largeText="10+" smallText="Projects" />
          <AboutItem largeText="Bachelor's Degree" smallText="Computer Science" />
          <AboutItem largeText="Experience In" smallText="Full stack development, Containerized environments and AI applications" />
        </div>
      </div>
      <div className="about-stats">
        <h4 className="stat-title">Languages</h4>
        <div className="progress-bars">
          {languages.map((lang) => (
            <ProgressBar key={lang.title} {...lang} />
          ))}
        </div>
        <h4 className="stat-title">Frameworks</h4>
        <div className="progress-bars">
          {frameworks.map((framework) => (
            <ProgressBar key={framework.title} {...framework} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
