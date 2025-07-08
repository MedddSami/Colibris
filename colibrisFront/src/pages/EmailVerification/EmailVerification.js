import React from "react";
import "./EmailVerification.css";

const logo1 = require("../../assets/images/logo1.png");

const EmailVerification = () => {
  return (
    <div className="email-verification-page">
      <div className="email-verification-logo-wrapper">
        <img src={logo1} alt="Logo" className="email-verification-logo-image" />
      </div>
      <div className="email-verification-content-wrapper">
        <h2>Vérification de l'email</h2>
        <p>Vérifiez votre boîte de réception !</p>
        <div className="email-verification-message-box">
          Un lien de vérification a été envoyé à votre email. Pour vous
          connecter, vous devez d'abord vérifier votre email.
        </div>
        <a href="/login">Retour à la connexion</a>
        <a href="/signUp">Pas de compte ? Créez-en un</a>
      </div>
    </div>
  );
};

export default EmailVerification;
