import React from "react";
import "./style.css";
import logo from "../assets/images/logo1.png";
import "../fonts.css";
import error404 from "../404/404";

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
      <div className="login-button">
        <a href="./404">Se connecter </a>
      </div>
    </header>
  );
};

export default Header;
