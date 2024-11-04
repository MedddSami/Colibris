/*import React, { useState } from "react";
import "./style.css";
import logo from "../assets/images/logo1.png";
import "../fonts.css";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      <button className="menu-toggle" onClick={toggleMenu}>
        ☰
      </button>
      <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`}>
        <ul>
          <li>
            <a href="/">Accueil</a>
          </li>
          <li>
            <a href="./404">Qui sommes-nous?</a>
          </li>
          <li>
            <a href="./404">Particuliers</a>
          </li>
          <li>
            <a href="./404">Entreprises</a>
          </li>
          <li>
            <a href="./404">Blog</a>
          </li>
          <li>
            <a href="./404">Shop</a>
          </li>
          <li>
            <a href="./404">Contact</a>
          </li>
          <li id="co1">Se connecter </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;*/

import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./style.css";
import logo from "../assets/images/logo1.png";
import "../fonts.css";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      <button className="menu-toggle" onClick={toggleMenu}>
        ☰
      </button>
      <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`}>
        <ul>
          <li>
            <Link to="/">Accueil</Link>
          </li>
          <li>
            <Link to="/404">Qui sommes-nous?</Link>
          </li>
          <li>
            <Link to="/404">Particuliers</Link>
          </li>
          <li>
            <Link to="/404">Entreprises</Link>
          </li>
          <li>
            <Link to="/404">Blog</Link>
          </li>
          <li>
            <Link to="/404">Shop</Link>
          </li>
          <li>
            <Link to="/contact">Contact</Link>
          </li>
          <li id="co1">
            <Link to="/signup">Se connecter</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
