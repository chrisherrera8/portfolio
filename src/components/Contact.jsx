import React from 'react';
import TypedTitle from './TypedTitle';

const ContactItem = ({ icon, label, value, href }) => (
  <div className="contact-item">
    <div className="contact-label">
      <i className={icon}></i>
      <span>{label}</span>
    </div>
    <a href={href}>{value}</a>
  </div>
);

const Contact = () => {
  return (
    <section className="section sec5 contact" id="contact">
      <div className="contact-container">
        <div className="main-title">
          <TypedTitle parts={[{ text: 'Get In ' }, { text: 'Touch', highlight: true }]} />
        </div>
        <div className="contact-content">
          <p>
            Let's get in touch about any project ideas you have or if you simply want to chat.
          </p>
          <div className="contact-info">
            <ContactItem
              icon="fas fa-envelope-open"
              label="Email"
              value="chris88herrera@gmail.com"
              href="mailto:chris88herrera@gmail.com"
            />
            <ContactItem
              icon="fas fa-phone"
              label="Phone"
              value="(818) 818 - 2279"
              href="tel:+18188182279"
            />
          </div>
          <div className="contact-icons">
            <div className="contact-icon">
              <a href="https://www.linkedin.com/in/chrisherrera10/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
            <div className="contact-icon">
              <a href="https://github.com/chrisherrera8" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                <i className="fab fa-github"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
