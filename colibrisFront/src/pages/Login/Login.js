import React, { useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const logo1 = require("../../assets/images/logo1.png");

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [toasts, setToasts] = useState([]);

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
    setFormData((prevData) => ({
      ...prevData,
      [name]: value.trim(),
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    if (!formData.email) {
      newErrors.email = "L'adresse e-mail est requise.";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Format d'e-mail invalide.";
      isValid = false;
    }
    if (!formData.password || formData.password.length < 6) {
      newErrors.password =
        "Le mot de passe doit comporter au moins 6 caractères.";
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
      const response = await axios.post(
        "http://localhost:5001/reg-auth/login",
        {
          email: formData.email,
          password: formData.password,
        }
      );

      console.log("Login Response:", response.data);

      if (response.data.token) {
        localStorage.setItem("authToken", response.data.token);
        window.dispatchEvent(new Event("storage"));
        addToast(
          "Connexion réussie ! Redirection vers le profil...",
          "success"
        );
        setTimeout(() => navigate("/profile"), 2000);
      } else {
        console.error("Login failed: No token received");
        addToast("Échec de la connexion : aucun jeton reçu.");
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response ? error.response.data : error.message
      );
      const errorMsg =
        error.response?.data?.message || "Erreur de connexion au serveur.";
      addToast(errorMsg);
    }
  };

  return (
    <div className="login-page">
      <div className="login-toast-container">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`login-toast login-toast-${toast.type}`}
          >
            <span>{toast.message}</span>
            <button
              className="login-toast-close"
              onClick={() => removeToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="login-logo-wrapper">
        <img src={logo1} alt="Logo" className="login-logo-image" />
      </div>
      <div className="login-form-wrapper">
        <h2>Bonjour à nouveau !</h2>
        <p>Content de vous revoir</p>
        <form id="login-form" onSubmit={handleSubmit}>
          <div className="login-input-group">
            <FaEnvelope className="login-icon" />
            <input
              className="login-input-field"
              name="email"
              placeholder="Adresse e-mail"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <p className="login-error">{errors.email}</p>}
          </div>
          <div className="login-input-group">
            <FaLock className="login-icon" />
            <input
              className="login-input-field"
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && (
              <p className="login-error">{errors.password}</p>
            )}
          </div>
          <button type="submit">Se connecter</button>
        </form>
        <a href="/forget-password">Mot de passe oublié ?</a>
        <a href="/signup">Pas de compte ? Créez-en un</a>
      </div>
    </div>
  );
};

export default Login;
