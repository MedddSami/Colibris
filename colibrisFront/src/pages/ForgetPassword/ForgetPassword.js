import React, { useState } from "react";
import { FaEnvelope } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css";
import logo1 from "../../assets/images/logo1.png";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    const newErrors = {};
    if (!email) {
      newErrors.email = "L'adresse e-mail est requise.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Format d'e-mail invalide.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/reg-auth/send-reset-code",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || "Une erreur s'est produite.");
      }

      setMessage("Code de réinitialisation envoyé à votre email.");
      navigate("/verify-code");
    } catch (error) {
      console.error("Échec de l'envoi du code de réinitialisation :", error);
      setErrors({ server: error.message });
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-logo-wrapper">
        <img src={logo1} alt="Logo" className="forgot-password-logo-image" />
      </div>
      <div className="forgot-password-form-wrapper">
        <h2>Mot de passe oublié ?</h2>
        <p>Entrez votre email pour réinitialiser votre mot de passe</p>
        {errors.server && (
          <p className="forgot-password-error">{errors.server}</p>
        )}
        {message && <p className="forgot-password-message">{message}</p>}
        <form id="forgot-password-form" onSubmit={handleSubmit}>
          <div className="forgot-password-input-group">
            <FaEnvelope className="forgot-password-icon" />
            <input
              className="forgot-password-input-field"
              id="email"
              type="email"
              placeholder="Adresse e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value.trim())}
              required
            />
            {errors.email && (
              <p className="forgot-password-error">{errors.email}</p>
            )}
          </div>
          <button type="submit">Envoyer le code de réinitialisation</button>
        </form>
        <a href="/login">Retour à la connexion</a>
        <a href="/signUp">Pas de compte ? Créez-en un</a>
      </div>
    </div>
  );
};

export default ForgotPassword;
