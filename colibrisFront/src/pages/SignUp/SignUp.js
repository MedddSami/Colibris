import React, { useState } from "react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaMapMarkerAlt,
  FaBriefcase,
} from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import { signup } from "../../Api/auth";
import "./SignUp.css";

const logo1 = require("../../assets/images/logo1.png");

const tunisianGovernates = [
  "Ariana",
  "Béja",
  "Ben Arous",
  "Bizerte",
  "Gabès",
  "Gafsa",
  "Jendouba",
  "Kairouan",
  "Kasserine",
  "Kébili",
  "Le Kef",
  "Mahdia",
  "Manouba",
  "Médenine",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sidi Bouzid",
  "Siliana",
  "Sousse",
  "Tataouine",
  "Tozeur",
  "Tunis",
  "Zaghouan",
];

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    role: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    role: "",
  });

  const [verificationMessage, setVerificationMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    if (!formData.name) {
      newErrors.name = "Nom d'utilisateur est requis.";
      isValid = false;
    }

    if (!formData.email) {
      newErrors.email = "L'adresse e-mail est requise.";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Format d'e-mail invalide.";
      isValid = false;
    }

    if (!formData.password) {
      newErrors.password = "Le mot de passe est requis.";
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password =
        "Le mot de passe doit comporter au moins 6 caractères.";
      isValid = false;
    }

    if (!formData.phone) {
      newErrors.phone = "Le numéro de téléphone est requis.";
      isValid = false;
    } else if (!/^\d{8}$/.test(formData.phone)) {
      newErrors.phone = "Le numéro de téléphone doit comporter 8 chiffres.";
      isValid = false;
    }

    if (!formData.location) {
      newErrors.location = "Le gouvernorat est requis.";
      isValid = false;
    }

    if (!formData.role) {
      newErrors.role = "Le rôle est requis.";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const data = {
      name: formData.name,
      email: formData.email,
      number: formData.phone,
      password: formData.password,
      location: formData.location,
      role: formData.role,
    };

    try {
      const response = await fetch("http://localhost:5001/reg-auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (response.ok) {
        setVerificationMessage(
          "Vérification de l'email envoyée ! Veuillez vérifier votre boîte de réception."
        );
        navigate("/login");
      } else {
        setVerificationMessage(result.msg || "Une erreur est survenue.");
      }
    } catch (error) {
      console.error("Error:", error);
      setVerificationMessage("Une erreur est survenue.");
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
            sollicitudin. Lorem ipsum dolor sit amet, consectetur adipiscing
            elit. Donec sollicitudin. Lorem ipsum dolor sit amet, consectetur
            adipiscing elit. Donec sollicitudin.
          </p>
        </div>
      </div>
      <div className="right-section">
        <h2>Bonjour !</h2>
        <p>Inscrivez-vous pour commencer</p>
        <form onSubmit={handleSubmit}>
          <div className="input-container">
            <FaUser className="icon" />
            <input
              type="text"
              name="name"
              placeholder="Nom d'utilisateur"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <p className="error">{errors.name}</p>}
          </div>
          <div className="input-container">
            <FaEnvelope className="icon" />
            <input
              type="email"
              name="email"
              placeholder="Adresse e-mail"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p className="error">{errors.email}</p>}
            {verificationMessage && (
              <p className="verification-message">{verificationMessage}</p>
            )}
          </div>
          <div className="input-container">
            <FaLock className="icon" />
            <input
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && <p className="error">{errors.password}</p>}
          </div>
          <div className="input-container">
            <FaPhone className="icon" />
            <input
              type="tel"
              name="phone"
              placeholder="Numéro de téléphone"
              value={formData.phone}
              onChange={handleChange}
            />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </div>
          <div className="input-container">
            <FaMapMarkerAlt className="icon" />
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
            >
              <option value="" disabled>
                Sélectionnez votre gouvernorat
              </option>
              {tunisianGovernates.map((governorate) => (
                <option key={governorate} value={governorate}>
                  {governorate}
                </option>
              ))}
            </select>
            {errors.location && <p className="error">{errors.location}</p>}
          </div>
          <div className="input-container">
            <FaBriefcase className="icon" />
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="" disabled>
                Sélectionnez votre rôle
              </option>
              <option value="particulier">Particulier</option>
              <option value="entreprise">Entreprise</option>
            </select>
            {errors.role && <p className="error">{errors.role}</p>}
          </div>
          <button type="submit">S'inscrire</button>
        </form>
        <a href="/login">Vous avez déjà un compte ? Connectez-vous</a>
        <button className="google-signin">
          <FcGoogle className="google-icon" /> Se connecter avec Google
        </button>
      </div>
    </div>
  );
};

export default SignUp;
