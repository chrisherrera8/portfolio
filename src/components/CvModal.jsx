import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CV } from '../cv';
import resume from './static_files/Resume.pdf';

const Bullets = ({ items }) => (
  <ul>
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
);

// The CV as an overlay. A native <dialog> gives us Escape to close, focus kept
// inside, and focus returned to the button afterwards. Portaled to <body> so
// the header's layout and entrance animation don't affect it.
const CvModal = ({ open, onClose }) => {
  const ref = useRef(null);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return createPortal(
    <dialog
      ref={ref}
      className="cv-modal"
      aria-labelledby="cv-name"
      onClose={onClose}
      // The content fills the dialog, so a click on the dialog itself is on the
      // backdrop. The press must start there too, or selecting text and letting
      // go outside the page would close the CV.
      onMouseDown={(e) => { pressedBackdrop.current = e.target === ref.current; }}
      onClick={(e) => { if (pressedBackdrop.current && e.target === ref.current) onClose(); }}
    >
      <div className="cv-toolbar">
        <a href={resume} download="Christian-Herrera-Resume.pdf" className="cv-download">
          <i className="fas fa-download" aria-hidden="true"></i>
          Download PDF
        </a>
        <button type="button" className="cv-close" aria-label="Close CV" onClick={onClose}>
          <i className="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
      <div className="cv-page" tabIndex={0} role="document">
        <h2 id="cv-name" className="cv-name">{CV.name}</h2>
        <p className="cv-contacts">
          {CV.contacts.map(({ value, href }) => (
            <a key={value} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
              {value}
            </a>
          ))}
        </p>
        <p>{CV.summary}</p>

        <h3>Professional Experience</h3>
        {CV.experience.map((job) => (
          <div key={job.company} className="cv-job">
            <h4>{job.title}</h4>
            <p><strong>{job.company}</strong> · {job.dates}</p>
            {job.projects.map((project, i) => (
              <React.Fragment key={project.name ?? i}>
                {project.name && <h5>{project.name}</h5>}
                <Bullets items={project.bullets} />
              </React.Fragment>
            ))}
            <p className="cv-stack">{job.stack}</p>
          </div>
        ))}

        <h3>Projects &amp; Professional Development</h3>
        <Bullets items={CV.personalProjects.bullets} />
        <p className="cv-stack">{CV.personalProjects.stack}</p>

        <h3>Education</h3>
        <p><strong>{CV.education.degree}</strong> · {CV.education.details}</p>

        <h3>Core Skills</h3>
        <Bullets items={CV.coreSkills} />

        <h3>Technology</h3>
        {CV.technology.map(({ group, items }) => (
          <p key={group}><strong>{group}:</strong> {items}</p>
        ))}
      </div>
    </dialog>,
    document.body
  );
};

export default CvModal;
