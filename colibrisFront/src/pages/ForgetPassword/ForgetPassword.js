import React, { useState } from "react";
import { FaEnvelope } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./ForgotPassword.css";
import logo1 from "../../assets/images/logo1.png";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();

  // Function to add a toast
  const addToast = (message, type = "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000); // Auto-dismiss after 5 seconds
  };

  // Function to remove a toast
  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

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
      addToast(newErrors.email);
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

      addToast("Code de réinitialisation envoyé à votre email.", "success");
      setTimeout(() => navigate("/verify-code"), 2000);
    } catch (error) {
      console.error("Échec de l'envoi du code de réinitialisation :", error);
      addToast(error.message);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-toast-container">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`forgot-password-toast forgot-password-toast-${toast.type}`}
          >
            <span>{toast.message}</span>
            <button
              className="forgot-password-toast-close"
              onClick={() => removeToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="forgot-password-logo-wrapper">
        <img src={logo1} alt="Logo" className="forgot-password-logo-image" />
      </div>
      <div className="forgot-password-form-wrapper">
        <h2>Mot de passe oublié ?</h2>
        <p>Entrez votre email pour réinitialiser votre mot de passe</p>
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
