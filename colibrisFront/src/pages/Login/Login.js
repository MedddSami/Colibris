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
        navigate("/profile");
      } else {
        console.error("Login failed: No token received");
        setErrors({ server: "Échec de la connexion : aucun jeton reçu." });
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response ? error.response.data : error.message
      );
      setErrors({
        server:
          error.response?.data?.message || "Erreur de connexion au serveur.",
      });
    }
  };

  return (
    <div className="login-page">
      <div className="login-logo-wrapper">
        <img src={logo1} alt="Logo" className="login-logo-image" />
      </div>
      <div className="login-form-wrapper">
        <h2>Bonjour à nouveau !</h2>
        <p>Content de vous revoir</p>
        {errors.server && <p className="login-error">{errors.server}</p>}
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
        <a href="/signUp">Pas de compte ? Créez-en un</a>
      </div>
    </div>
  );
};

export default Login;
