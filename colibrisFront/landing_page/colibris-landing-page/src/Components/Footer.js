import React from "react";
import "./style.css";
import logo from "../assets/images/logo2.png";
import facebook from "../assets/images/facebook.png";
import linkedin from "../assets/images/linkedin.png";
import instagram from "../assets/images/instagram.png";
import whatsapp from "../assets/images/whatsapp.png";
const Footer = () => {
  return (
    <footer>
      <img className="logoo" src={logo} alt="logo" />
      <div className="infos">
        <h2 className="contact">
          Contacter{" "}
          <span style={{ fontFamily: "AmpleSoftBold" }}>COLIBRIS</span>
        </h2>
        <p>
          Notre équipe se met à votre disposition pour répondre à toutes vos
          questions et/ou vous guider dans la prise de rdv pour la collecte ou
          en apprendre plus sur Colibris.
        </p>
        <h2 className="number">(+216) 58 330 734</h2>
        <h2 className="email">contact@colibris.tn</h2>
      </div>
      <div className="scoialMedia">
        <a href="#">
          <img src={whatsapp} />
        </a>
        <a href="#">
          <img src={linkedin} />
        </a>
        <a href="#" alt="instagram">
          <img src={instagram} />
        </a>
        <a href="https://www.facebook.com/colibristunisie?mibextid=ZbWKwL" alt="facebook">
          <img src={facebook} />
        </a>
      </div>
    </footer>
  );
};

export default Footer;
