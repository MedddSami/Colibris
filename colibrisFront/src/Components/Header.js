import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./style.css";
import logo from "../assets/images/logo1.png";
import { HiOutlineUserCircle } from "react-icons/hi";
import { BsCartFill } from "react-icons/bs";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isClientSubMenuOpen, setIsClientSubMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleSubMenu = () => {
    setIsSubMenuOpen(!isSubMenuOpen);
  };

  const toggleClientSubMenu = () => {
    setIsClientSubMenuOpen(!isClientSubMenuOpen);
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
            <Link to="/404">A Propos</Link>
          </li>
          <li className="client-menu" onClick={toggleClientSubMenu}>
            Client
            {isClientSubMenuOpen && (
              <div className="client-submenu">
                <Link to="/client/entreprise">Entreprise</Link>
                <Link to="/client/particulier">Particulier</Link>
              </div>
            )}
          </li>
          <li>
            <Link to="/blog">Blog</Link>
          </li>
          <li>
            <Link to="/shop">Shop</Link>
          </li>
          <li>
            <Link to="/contact">Contact</Link>
          </li>
          {/* 
          <li>
            <Link to="/cart" className="cart-link">
              <BsCartFill size={26} />
              <div className="cart-badge">2</div>
            </Link>
          </li>

          <li className="user-menu" onClick={toggleSubMenu}>
            <HiOutlineUserCircle size={26} />
            {isSubMenuOpen && (
              <div className="submenu">
                <Link to="/login">Login</Link>
                <Link to="/signup">SignUp</Link>
              </div>
            )}
          </li>
          */}
        </ul>
      </nav>
    </header>
  );
};

export default Header;
