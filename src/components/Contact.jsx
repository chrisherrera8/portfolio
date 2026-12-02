import React from 'react';
import resume from './static_files/Resume.pdf';

const ContactItem = ({ icon, label, value }) => (
  <div className="contact-item">
    <div className="contact-label">
      <i className={icon}></i>
      <span>{label}</span>
    </div>
    <p>{value}</p>
  </div>
);

const Contact = () => {
  return (
    <section className="section sec5 contact" id="contact">
      <div className="contact-container">
        <div className="main-title">
          <h2>Contact <span>Me</span></h2>
        </div>
        <div className="contact-content">
          <div className="left-contact">
            <h4>Contact me here</h4>
            <p>
              Let's get in touch about any project ideas you have or if you simply want to chat
            </p>
            <div className="contact-info">
              <ContactItem
                icon="fas fa-user-graduate"
                label="Education"
                value="Bachelors in Computer Science"
              />
              <ContactItem
                icon="fas fa-map-marker-alt"
                label="Location"
                value="Los Angeles, CA"
              />
              <ContactItem
                icon="fas fa-envelope-open"
                label="Email"
                value="chris88herrera@gmail.com"
              />
              <ContactItem
                icon="fas fa-phone"
                label="Phone"
                value="(818) 818 - 2279"
              />
            </div>
            <div className="contact-icons">
              <div className="contact-icon" style={{ display: 'inline-block' }}>
                <a href="https://www.linkedin.com/in/chrisherrera10/">
                  <i className="fab fa-linkedin"></i>
                </a>
              </div>
              <div className="contact-icon" style={{ display: 'inline-block' }}>
                <a href="https://github.com/chris88herr">
                  <i className="fab fa-github"></i>
                </a>
              </div>
            </div>
          </div>
          <div className="right-contact">
            <form className="contact-form">
              <div className="input-control i-c-2">
                <input type="text" required placeholder="Your Name" />
                <input type="text" required placeholder="Your Email" />
              </div>
              <div className="input-control">
                <input type="text" required placeholder="Subject" />
              </div>
              <div className="input-control">
                <textarea required cols="15" rows="10" placeholder="Message here.."></textarea>
              </div>
              <div className="submit-btn">
                <a href={resume} download className="main-btn">
                  <span className="btn-text">Download Resume</span>
                  <span className="btn-icon"><i className="fas fa-download"></i></span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
