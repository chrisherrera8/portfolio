import React from 'react';
import TypedTitle from './TypedTitle';
import spotilyApp from './img/spotilyrics-app-img.png';
import spotilyBackend from './img/spotilyrics-backend.png';
import laVilla from './img/la-villa-img.jpg';

const PortfolioItem = ({ image, github, link }) => (
  <div className="portfolio-item">
    <div className="image">
      <img src={image} alt="portfolio" />
    </div>
    <div className="hover-item">
      <h3>Project Source</h3>
      <div className="icons">
        <a href={github} className="icon">
          <i className="fab fa-github"></i>
        </a>
        {link && (
          <a href={link} className="icon">
            <i className="fas fa-angle-double-right"></i>
          </a>
        )}
      </div>
    </div>
  </div>
);

const Portfolio = () => {
  const projects = [
    {
      image: spotilyApp,
      github: 'https://github.com/chris88herr/spotily-front-end',
      link: 'https://spotily-app-front-end.herokuapp.com/',
    },
    {
      image: spotilyBackend,
      github: 'https://github.com/chris88herr/spotily-back-end',
      link: null,
    },
    {
      image: laVilla,
      github: 'https://github.com/lavill491/LaVilla',
      link: null,
    },
  ];

  return (
    <section className="section sec3 portfolio" id="portfolio">
      <div className="main-title">
        <TypedTitle parts={[{ text: 'Personal ' }, { text: 'Projects', highlight: true }]} />
      </div>
      <p className="portfolio-text">Here is some of the projects I've worked on in the past.</p>
      <div className="portfolios">
        {projects.map((project, index) => (
          <PortfolioItem key={index} {...project} />
        ))}
      </div>
    </section>
  );
};

export default Portfolio;
