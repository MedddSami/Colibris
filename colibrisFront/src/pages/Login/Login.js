import React, { useState } from "react";
import { FaEnvelope, FaLock } from "react-icons/fa";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import { login } from "../../Api/auth";

const logo1 = require("../../assets/images/logo1.png");

const Login = () => {
  const navigate = useNavigate();

  // Initialize state
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Validate form
  const validateForm = () => {
    if (!formData.email || !formData.password) {
      return false; // Check if both fields are filled
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const data = {
      email: formData.email,
      password: formData.password,
    };

    try {
      await login(data, navigate); // Call login function from API
    } catch (error) {
      console.error("Login failed", error);
    }
  };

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
        <h2>Bonjour à nouveau !</h2>
        <p>Content de vous revoir</p>
        <form onSubmit={handleSubmit}>
          <div className="input-container">
            <FaEnvelope className="icon" />
            <input
              type="email"
              name="email"
              placeholder="Adresse e-mail"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-container">
            <FaLock className="icon" />
            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={formData.password}
              onChange={handleChange}
              required
            />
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