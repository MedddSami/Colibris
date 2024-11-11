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
      <div className="footer-container">
        <div className="col-footer">
          <img src={logo} className="logo-footer" alt="logo" />

          <div>
            Notre équipe se met à votre disposition pour répondre à toutes vos
            questions et/ou vous guider dans la prise de rdv pour la collecte ou
            en apprendre plus sur Colibris.
          </div>
        </div>
        <div className="col-footer">
          <h4>Navigation</h4>
        </div>

        <div className="col-footer">
          Notre équipe se met à votre disposition pour répondre à toutes vos
          questions et/ou vous guider dans la prise de rdv pour la collecte ou
          en apprendre plus sur Colibris.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
{
  /*
  
  <img id="l" className="logoo" src={logo} alt="logo" />
      <div className="infos">
        <h2 className="contact" id="c1">
          Contacter{" "}
          <span style={{ fontFamily: "AmpleSoftBold" }}>COLIBRIS</span>
        </h2>
        <p id="p">
          Notre équipe se met à votre disposition pour répondre à toutes vos
          questions et/ou vous guider dans la prise de rdv pour la collecte ou
          en apprendre plus sur Colibris.
        </p>

        <div className="xy">
          <h2 className="number">(+216) 58 330 734</h2>
          <h2 className="email">contact@colibris.tn</h2>
        </div>
      </div>

      <div className="cont">
        <div className="child">
          <a href="https://web.whatsapp.com">
            <img id="im1" src={whatsapp} />
          </a>
          <a href="https://www.linkedin.com/in/selim-ben-ahmed-598b9956/">
            <img id="im2" src={linkedin} />
          </a>
        </div>
        <div className="child">
          <a href="https://www.instagram.com/colibristunisie/" alt="instagram">
            <img id="im3" src={instagram} />
          </a>
          <a
            href="https://www.facebook.com/colibristunisie?mibextid=ZbWKwL"
            alt="facebook"
          >
            <img id="im4" src={facebook} />
          </a>
        </div>
      </div>
  
  
  */
}
