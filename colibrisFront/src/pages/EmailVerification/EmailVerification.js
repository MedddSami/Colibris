import React from "react";
import "./EmailVerification.css";

const logo1 = require("../../assets/images/logo1.png");

const EmailVerification = () => {
  return (
    <div className="container">
      <div className="left-section">
              <div className="logo-container">
                <img src={logo1} alt="Logo" className="logo" />
              </div>
              <div className="text-container">
                <h2>Rejoignez la communauté</h2>
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec
                  sollicitudin. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Donec sollicitudin. Lorem ipsum dolor sit amet, consectetur adipiscing
                  elit. Donec sollicitudin.
                </p>
              </div>
            </div>
      <div className="right-section">
        <h2>Vérification de l'email</h2>
        <p>Vérifiez votre email !</p>
        <div className="message-box">
          Un lien de vérification a été envoyé à votre email. Pour vous
          connecter, vous devez d'abord vérifier votre email.
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;

