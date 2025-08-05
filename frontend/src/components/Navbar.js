import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🧮</span>
          Personal Calculator 
        </Link>
        
      </div>
    </nav>
  );
};

export default Navbar;
