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
  const navigate = useNavigate();
  const menuRef = useRef(null);

  console.log("Header component rendered"); // Debug

  useEffect(() => {
    setIsAuthenticated(!!localStorage.getItem("authToken"));
  }, []);

  useEffect(() => {
    const handleLinkClick = (event) => {
      if (event.target.tagName === "A" || event.target.closest(".cart-link")) {
        setIsMenuOpen(false); // Close menu when clicking cart or refill cart links
      }
    };
    const navElement = menuRef.current;
    navElement.addEventListener("click", handleLinkClick);
    return () => {
      navElement.removeEventListener("click", handleLinkClick);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        !event.target.closest(".menu-toggle") &&
        !event.target.closest(".user-menu")
      ) {
        setIsSubMenuOpen(false); // Close submenu only if click is outside menu and user-menu
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    console.log("Menu toggled:", !isMenuOpen); // Debug
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleSubMenu = (event) => {
    event.stopPropagation(); // Prevent click from bubbling to nav or document
    console.log("Submenu toggled:", !isSubMenuOpen); // Debug
    setIsSubMenuOpen(!isSubMenuOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    setIsAuthenticated(false);
    navigate("/");
  };

  return (
    <header className="header">
      <div className="logo">
        <img src={logo} alt="Logo" />
      </div>
      <button
        className="menu-toggle"
        onClick={toggleMenu}
        aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={isMenuOpen}
      >
        {isMenuOpen ? "✕" : "☰"}
      </button>
      <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`} ref={menuRef}>
        <ul>
          <li>
            <Link to="/">Accueil</Link>
          </li>
          <li>
            <Link to="/Apropos">A Propos</Link>
          </li>
          <li>
            <Link to="/particulier">Réservez</Link>
          </li>
          <li>
            <Link to="/blogs">Blog</Link>
          </li>
          <li>
            <Link to="/shop">Shop</Link>
          </li>
          <li>
            <Link to="/refill-shop">Refill</Link>
          </li>
          <li>
            <Link to="/packs">Packs</Link>
          </li>
          <li>
            <Link to="/contact">Contact</Link>
          </li>
          <li className="cart-menu">
            <div className="cart-links">
              <Link to="/cart" className="cart-link">
                <BsCartFill size={26} />
                <div className="cart-badge">2</div>
              </Link>
              <Link to="/refill-cart" className="cart-link">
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
                    <Link to="/profile">Profile</Link>
                    <Link to="/admin">Admin</Link>
                    <button onClick={handleLogout} className="logout-btn">
                      <FaSignOutAlt size={20} />
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login">Login</Link>
                    <Link to="/signup">SignUp</Link>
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
