import React, { useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./VerifyCode.css";
import logo1 from "../../assets/images/logo1.png";

const VerifyCode = () => {
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "code") {
      const inputValue = value.replace(/[^0-9]/g, ""); // Allow only numeric values
      if (inputValue.length <= 6) {
        setCode(inputValue);
      }
    } else if (name === "email") {
      setEmail(value.trim());
    } else if (name === "newPassword") {
      setNewPassword(value.trim());
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    if (!email) {
      newErrors.email = "L'adresse e-mail est requise.";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Format d'e-mail invalide.";
      isValid = false;
    }
    if (!newPassword || newPassword.length < 6) {
      newErrors.newPassword =
        "Le mot de passe doit comporter au moins 6 caractères.";
      isValid = false;
    }
    if (!code || code.length !== 6) {
      newErrors.code = "Le code doit comporter exactement 6 chiffres.";
      isValid = false;
    }

    setErrors(newErrors);
    if (!isValid) {
      Object.values(newErrors).forEach((error) => addToast(error));
    }
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5001/reg-auth/verify-reset-code",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, resetCode: code, newPassword }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.msg || "Code de réinitialisation invalide.");
      }

      addToast("Mot de passe réinitialisé avec succès.", "success");
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      console.error("Échec de la vérification :", error);
      addToast(error.message);
    }
  };

  return (
    <div className="vc-page">
      <div className="vc-toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`vc-toast vc-toast-${toast.type}`}>
            <span>{toast.message}</span>
            <button
              className="vc-toast-close"
              onClick={() => removeToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="vc-logo-wrapper">
        <img src={logo1} alt="Logo" className="vc-logo-image" />
      </div>
      <div className="vc-form-wrapper">
        <h2>Vérification du code</h2>
        <p>Entrez le code reçu et votre nouveau mot de passe</p>
        <form className="vc-form" onSubmit={handleSubmit}>
          <div className="vc-input-group">
            <FaEnvelope className="vc-icon" />
            <input
              className="vc-input-field"
              id="email"
              type="email"
              name="email"
              placeholder="Adresse e-mail"
              value={email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="vc-error">{errors.email}</p>}
          </div>
          <div className="vc-input-group">
            <FaLock className="vc-icon" />
            <input
              className="vc-input-field"
              id="newPassword"
              type="password"
              name="newPassword"
              placeholder="Nouveau mot de passe"
              value={newPassword}
              onChange={handleChange}
              required
            />
            {errors.newPassword && (
              <p className="vc-error">{errors.newPassword}</p>
            )}
          </div>
          <div className="vc-input-group">
            <input
              className="vc-input-field"
              id="code"
              type="text"
              name="code"
              maxLength="6"
              placeholder="Code (6 chiffres)"
              value={code}
              onChange={handleChange}
              required
            />
            {errors.code && <p className="vc-error">{errors.code}</p>}
          </div>
          <button type="submit">Vérifier et réinitialiser</button>
          <a href="/forget-password">Code non reçu ? Renvoyer</a>
          <a href="/login">Retour à la connexion</a>
        </form>
      </div>
    </div>
  );
};

export default VerifyCode;
