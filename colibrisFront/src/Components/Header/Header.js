import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./style.css";
import logo from "../../assets/images/logo1.png";
import { HiUserCircle } from "react-icons/hi";
import { BsCartFill, BsBoxFill } from "react-icons/bs";
import { FaSignOutAlt } from "react-icons/fa";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSubMenuOpen, setIsSubMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    const checkAuth = () => {
      const authToken = localStorage.getItem("authToken");
      setIsAuthenticated(!!authToken);
      setIsAdmin(localStorage.getItem("isAdmin") === "true");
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
              Réservez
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
            <Link to="/refill-shop" onClick={closeMenu}>
              Refill
            </Link>
          </li>
          <li>
            <Link to="/packs" onClick={closeMenu}>
              Packs
            </Link>
          </li>
          <li>
            <Link to="/contact" onClick={closeMenu}>
              Contact
            </Link>
          </li>
          <li>
            <Link to="/faq" onClick={closeMenu}>
              FAQs
            </Link>
          </li>
          <li>
            <Link to="/actions" onClick={closeMenu}>
              Actions
            </Link>
          </li>
          <li className="cart-menu">
            <div className="cart-links">
              <Link to="/cart" className="cart-link" onClick={closeMenu}>
                <BsCartFill size={26} />
                <div className="cart-badge">2</div>
              </Link>
              <Link to="/refill-cart" className="cart-link" onClick={closeMenu}>
                <BsBoxFill size={26} />
                <div className="cart-badge">1</div>
              </Link>
            </div>
          </li>
          <li className="user-menu" onClick={toggleSubMenu}>
            <HiUserCircle size={26} />
            {isSubMenuOpen && (
              <div className="submenu">
                {isAuthenticated ? (
                  <>
                    <Link to="/dashboard-Utilisateur" onClick={closeMenu}>
                      Profile
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={closeMenu}>
                        Admin
                      </Link>
                    )}
                    <button onClick={handleLogout} className="logout-btn">
                      <FaSignOutAlt size={20} />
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
