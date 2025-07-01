/*import React, { useState } from "react";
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    return formData.email && formData.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      console.error("Please fill in all fields.");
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

        // Force header update by triggering storage event manually
        window.dispatchEvent(new Event("storage"));

        // Redirect to profile page
        navigate("/profile");
      } else {
        console.error("Login failed: No token received");
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response ? error.response.data : error.message
      );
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
            sollicitudin.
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
              name="email"
              placeholder="Adresse e-mail ou numéro"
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

export default Login;*/
/*import React, { useState } from "react";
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    return formData.email && formData.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      console.error("Please fill in all fields.");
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

        // Force header update by triggering storage event manually
        window.dispatchEvent(new Event("storage"));

        // Decode JWT to get user info
        const tokenPayload = JSON.parse(
          atob(response.data.token.split(".")[1])
        );
        const userRole = tokenPayload.user.role;
        //user navigate the the home

        // if we want the user to navigate to dashboard
        if (userRole === "particulier") {
          navigate("/");

          //navigate("/dashboard-particulier");
        } else if (userRole === "entreprise") {
          navigate("/");

          //navigate("/dashboard-entreprise");
        } else {
          navigate("/admin");
        }
      } else {
        console.error("Login failed: No token received");
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response ? error.response.data : error.message
      );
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
            sollicitudin.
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
              //type="email"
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

export default Login;*/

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    return formData.email && formData.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      console.error("Please fill in all fields.");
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

        // Force header update by triggering storage event manually
        window.dispatchEvent(new Event("storage"));

        // Redirect to profile page
        navigate("/profile");
      } else {
        console.error("Login failed: No token received");
      }
    } catch (error) {
      console.error(
        "Login error:",
        error.response ? error.response.data : error.message
      );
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
            sollicitudin.
          </p>
        </div>
      </div>
      <div className="right-section">
        <h2>Bonjour à nouveau !</h2>
        <p>Content de vous revoir</p>
        <form id="login-form" onSubmit={handleSubmit}>
          <div className="input-container">
            <FaEnvelope className="icon" />
            <input
              id="input"
              name="email"
              placeholder="Adresse e-mail ou numéro"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="input-container">
            <FaLock className="icon" />
            <input
              id="input"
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
