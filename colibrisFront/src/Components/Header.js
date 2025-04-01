/*import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./style.css";
import logo from "../assets/images/logo1.png";
import { HiOutlineUserCircle } from "react-icons/hi";
import { BsCartFill } from "react-icons/bs";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const menuRef = useRef(null); // Référence pour le menu

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen); // Inverse l'état du menu (ouvert/fermé)
  };

  const closeMenu = () => {
    setIsMenuOpen(false); // Ferme le menu
  };

  const toggleSubMenu = () => {
    setIsSubMenuOpen(!isSubMenuOpen);
  };

  // Fermer le menu lors d'un clic en dehors du menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      {/* Bouton pour ouvrir/fermer le menu 
      <button className="menu-toggle" onClick={toggleMenu}>
        {isMenuOpen ? "✕" : "☰"} {/* Affiche "✕" si le menu est ouvert, sinon "☰" 
      </button>
      {/* Menu de navigation 
      <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`} ref={menuRef}>
        {/* Bouton "X" pour fermer le menu 
        <button className="close-menu" onClick={closeMenu}>
          ✕
        </button>
        <ul>
          <li>
            <Link to="/" onClick={closeMenu}>Accueil</Link>
          </li>
          <li>
            <Link to="/Apropos" onClick={closeMenu}>A Propos</Link>
          </li>
          <li>
            <Link to="/particulier" onClick={closeMenu}>Collection</Link>
          </li>
          <li>
            <Link to="/blog" onClick={closeMenu}>Blog</Link>
          </li>
          <li>
            <Link to="/shop" onClick={closeMenu}>Shop</Link>
          </li>
          <li>
            <Link to="/contact" onClick={closeMenu}>Contact</Link>
          </li>
          <li>
            <Link to="/cart" className="cart-link" onClick={closeMenu}>
              <BsCartFill size={26} />
              <div className="cart-badge">2</div>
            </Link>
          </li>
          <li className="user-menu" onClick={toggleSubMenu}>
            <HiOutlineUserCircle size={26} />
            {isSubMenuOpen && (
              <div className="submenu">
                <Link to="/login" onClick={closeMenu}>Login</Link>
                <Link to="/signup" onClick={closeMenu}>SignUp</Link>
                <Link to="/profile" onClick={closeMenu}>Profile</Link>
              </div>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;*/

import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./style.css";
import logo from "../assets/images/logo1.png";
import { HiOutlineUserCircle } from "react-icons/hi";
import { BsCartFill } from "react-icons/bs";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    // Function to check authentication status
    const checkAuth = () => {
      setIsAuthenticated(!!localStorage.getItem("authToken"));
    };

    checkAuth(); // Initial check on component mount

    window.addEventListener("storage", checkAuth); // Listen for changes in other tabs

    return () => {
      window.removeEventListener("storage", checkAuth);
    };
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const toggleSubMenu = () => {
    setIsSubMenuOpen(!isSubMenuOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken"); // Remove token
    setIsAuthenticated(false); // Update state
    navigate("/"); // Redirect to home
  };

  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      <button className="menu-toggle" onClick={toggleMenu}>
        {isMenuOpen ? "✕" : "☰"}
      </button>
      <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`} ref={menuRef}>
        <button className="close-menu" onClick={closeMenu}>
          ✕
        </button>
        <ul>
          <li>
            <Link to="/" onClick={closeMenu}>
              Accueil
            </Link>
          </li>
          <li>
            <Link to="/Apropos" onClick={closeMenu}>
              A Propos
            </Link>
          </li>
          <li>
            <Link to="/particulier" onClick={closeMenu}>
              Collection
            </Link>
          </li>
          <li>
            <Link to="/blogs" onClick={closeMenu}>
              Blog
            </Link>
          </li>
          <li>
            <Link to="/shop" onClick={closeMenu}>
              Shop
            </Link>
          </li>
          <li>
            <Link to="/contact" onClick={closeMenu}>
              Contact
            </Link>
          </li>
          <li>
            <Link to="/cart" className="cart-link" onClick={closeMenu}>
              <BsCartFill size={26} />
              <div className="cart-badge">2</div>
            </Link>
          </li>
          <li className="user-menu" onClick={toggleSubMenu}>
            <HiOutlineUserCircle size={26} />
            {isSubMenuOpen && (
              <div className="submenu">
                {isAuthenticated ? (
                  <>
                    <Link to="/profile" onClick={closeMenu}>
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="logout-btn">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={closeMenu}>
                      Login
                    </Link>
                    <Link to="/signup" onClick={closeMenu}>
                      SignUp
                    </Link>
                  </>
                )}
              </div>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
