import React from "react";
import "./style.css";
import logo from "../assets/images/logo1.png";
import { Link } from "react-router-dom";

const FooterTest = () => {
  return (
    <footer>
      <div className="container">
        <div className="row">
          <div className="col" id="useful-links">
            <h4>Navigations</h4>
            <div className="links">
              <Link to="/apropos">A Propos</Link>
              <Link to="/entreprise">Entreprise</Link>
              <Link to="/particulier">Particulier</Link>

              <Link to="/blog">Blog</Link>
              <Link to="/shop">Shop</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>
          <div className="col" id="company">
            <img src={logo} alt="Company Logo" className="logo-footer" />

            <p>
              Notre équipe se met à votre disposition pour répondre à toutes vos
              questions et/ou vous guider dans la prise de rdv pour la collecte
              ou en apprendre plus sur Colibris.
            </p>
            <div className="social">
              <a href="#" aria-label="WhatsApp">
                <i className="fab fa-whatsapp"></i>
              </a>
              <a
                href="https://www.facebook.com/colibristunisie?mibextid=ZbWKwL"
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-facebook"></i>
              </a>
              <a
                href="https://www.instagram.com/colibristunisie/"
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-instagram"></i>
              </a>
              <a
                href="https://www.linkedin.com/in/selim-ben-ahmed-598b9956/"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <i className="fab fa-linkedin"></i>
              </a>
            </div>
          </div>
          <div className="col" id="contact">
            <h4>Contact</h4>
            <div className="contact-details">
              <i className="fa fa-envelope"></i>
              <p>contact@colibris.tn</p>
            </div>
            <div className="contact-details">
              <i className="fa fa-phone"></i>
              <p>(+216) 58 330 734</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterTest;
