import React from 'react';

function Footer() {
  return (
    <footer className="bg-dark text-light py-3" style={{textAlign: 'center', marginTop: 'auto'}}>
      © {new Date().getFullYear()} Disaster Relief System | All Rights Reserved
    </footer>
  );
}

export default Footer;
