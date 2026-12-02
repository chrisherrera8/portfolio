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

const SkillList = ({ items }) => (
  <ul className="skill-list">
    {items.map((item) => (
      <li key={item} className="skill-item">{item}</li>
    ))}
  </ul>
);

const About = () => {
  const languages = ['Java', 'Python', 'JavaScript', 'HTML5', 'CSS', 'SQL', 'C++'];

  const frameworks = ['Django', 'React', 'Spring', 'Android Development'];

  return (
    <section className="section sec2 about" id="about">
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
          <p>Welcome to my page!</p>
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
        <div className="stat-group">
          <h4 className="stat-title">Languages</h4>
          <SkillList items={languages} />
        </div>
        <div className="stat-group">
          <h4 className="stat-title">Frameworks</h4>
          <SkillList items={frameworks} />
        </div>
      </div>
    </section>
  );
};

export default About;
