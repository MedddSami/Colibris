import React, { useState } from "react";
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
        </ul>
      </nav>
    </header>
  );
};

export default Header;
