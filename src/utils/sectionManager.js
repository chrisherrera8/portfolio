// Utility functions for managing section navigation
export const handleControlClick = (controlId, setActiveSection) => {
  setActiveSection(controlId);
};

export const getSectionClass = (sectionId, activeSection) => {
  return activeSection === sectionId ? 'active' : '';
};

export const getControlClass = (controlId, activeSection) => {
  return activeSection === controlId ? 'active-btn' : '';
};
