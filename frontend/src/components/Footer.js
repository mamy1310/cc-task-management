import React from 'react';

const Footer = () => {
  return (
    <footer style={{ backgroundColor: '#4b6cb7' }}>
      <p>&copy; {new Date().getFullYear()} Application Mes Tâches</p>
    </footer>
  );
};

export default Footer;
