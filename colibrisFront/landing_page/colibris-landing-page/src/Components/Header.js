import React from "react";
import "./style.css";
import logo from "../assets/images/logo1.png";
import "../fonts.css";

const Header = () => {
  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      <nav className="nav">
        <ul>
          <li>
            <a href="/">Accueil</a>
          </li>
          <li>
            <a href="/about">Qui sommes-nous?</a>
          </li>
          <li>
            <a href="/services">Particuliers</a>
          </li>
          <li>
            <a href="/companies">Entreprises</a>
          </li>
          <li>
            <a href="/blog">Blog</a>
          </li>
          <li>
            <a href="/shop">Shop</a>
          </li>
          <li>
            <a href="/contact">Contact</a>
          </li>
        </ul>
      </nav>
      <div className="login-button">
        <a href="/login">Se connecter </a>
      </div>
    </header>
  );
};

export default Header;
