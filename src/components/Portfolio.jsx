import React, { useLayoutEffect, useRef } from 'react';
import TypedTitle from './TypedTitle';
import spotilyApp from './img/spotilyrics-app-img.png';
import spotilyBackend from './img/spotilyrics-backend.png';
import laVilla from './img/la-villa-img.jpg';

// The first sentence of a description: up to the first . ! or ? that ends a word.
const firstSentence = (text) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

// The description as one paragraph: the first sentence shows, and the rest
// runs on after it, hidden until hover. The wrapper clips the paragraph to the
// first sentence's lines; on hover it grows to the full height. Those two
// heights are measured here, since CSS can't tell where a sentence ends.
const Description = ({ text }) => {
  const paragraph = useRef(null);
  const first = useRef(null);
  const shown = firstSentence(text);

  useLayoutEffect(() => {
    const p = paragraph.current;
    const measure = () => {
      const top = p.getBoundingClientRect().top;
      const lines = first.current.getClientRects();
      const collapsed = lines[lines.length - 1].bottom - top;
      p.parentElement.style.setProperty('--collapsed', `${collapsed}px`);
      p.parentElement.style.setProperty('--expanded', `${p.offsetHeight}px`);
    };
    measure();
    // Re-measure when the text rewraps: a resize, or the web font loading.
    const observer = new ResizeObserver(measure);
    observer.observe(p);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div className="portfolio-info-text">
      <p ref={paragraph}>
        <span ref={first}>{shown}</span>
        <span className="portfolio-info-more">{text.slice(shown.length)}</span>
      </p>
    </div>
  );
};

const PortfolioItem = ({ image, title, description, github, link }) => (
  <div className="portfolio-item">
    <div className="image">
      <img src={image} alt={title} />
    </div>
    {description && (
      <div className="portfolio-info">
        <Description text={description} />
      </div>
    )}
    <div className="hover-item">
      <h3>Project Source</h3>
      <div className="icons">
        <a href={github} className="icon" target="_blank" rel="noopener noreferrer">
          <i className="fab fa-github"></i>
        </a>
        {link && (
          <a href={link} className="icon" target="_blank" rel="noopener noreferrer">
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
      title: 'Spotily',
      description:
        'A Spotify web player with synced lyrics display to use as karaoke. Built with React, Spring Boot, PostgreSQL and the Spotify API. Fetches lyrics using LRCLIB API and stores them for future use.',
      github: 'https://github.com/chris88herr/spotily-front-end',
      link: 'https://spotily.chris88herrera.workers.dev',
    },
    // {
    //   image: spotilyBackend,
    //   github: 'https://github.com/chris88herr/spotily-back-end',
    //   link: null,
    // },
    // {
    //   image: laVilla,
    //   github: 'https://github.com/lavill491/LaVilla',
    //   link: null,
    // },
  ];

  return (
    <section className="section sec3 portfolio" id="portfolio">
      <div className="main-title">
        <TypedTitle parts={[{ text: 'Personal ' }, { text: 'Projects', highlight: true }]} />
      </div>
      <p className="portfolio-text">Here's what I've been working on.</p>
      <div className="portfolios">
        {projects.map((project, index) => (
          <PortfolioItem key={index} {...project} />
        ))}
      </div>
    </section>
  );
};

export default Portfolio;
