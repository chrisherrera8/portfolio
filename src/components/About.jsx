import React from 'react';
import TypedTitle from './TypedTitle';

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
        <TypedTitle parts={[{ text: 'About ' }, { text: 'Me', highlight: true }]} />
      </div>
      <div className="about-container">
        <div className="left-about">
          <p>
            I started interning at Vance & Hines in 2019 providing support for their customer support data analytics and reporting.
            My first job out of college was at Mercury Insurance working on their internal dashboards and their rule based system for their underwriting teams.
            Then moved onto consultancy for 3 years at Enfuse where I worked on a variety of projects ranging from internal dashboards, 
            recommendation systems and AI applications. 
            I consider myself a full stack developer experienced on cloud and on-premise environments. 
          </p>
          <p>Welcome to my page!</p>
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
