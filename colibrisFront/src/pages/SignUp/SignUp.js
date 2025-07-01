import React, { useState, useEffect } from "react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaBriefcase,
  FaImage,
} from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import "./SignUp.css";

const logo1 = require("../../assets/images/logo1.png");

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    number1: "",
    number2: "",
    location1: "",
    location2: "",
    role: "",
    profileImage: null,
  });

  const [errors, setErrors] = useState({});
  const [verificationMessage, setVerificationMessage] = useState("");
  const [governorates, setGovernorates] = useState([]);
  const [selectedFileName, setSelectedFileName] = useState("");

  useEffect(() => {
    const fetchGovernorates = async () => {
      try {
        const data = await new Promise((resolve) =>
          setTimeout(
            () =>
              resolve([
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
              ]),
            1000
          )
        );
        setGovernorates(data);
      } catch (error) {
        console.error("Erreur lors du chargement des gouvernorats:", error);
      }
    };
    fetchGovernorates();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profileImage") {
      if (files[0]) {
        const validTypes = [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/gif",
        ];
        if (!validTypes.includes(files[0].type)) {
          setErrors((prev) => ({
            ...prev,
            profileImage: "Images uniquement (jpeg, jpg, png, gif)",
          }));
          return;
        }
        if (files[0].size > 5 * 1024 * 1024) {
          setErrors((prev) => ({
            ...prev,
            profileImage: "L'image doit être inférieure à 5 Mo",
          }));
          return;
        }
      }
      setFormData((prev) => ({ ...prev, profileImage: files[0] }));
      setSelectedFileName(files[0] ? files[0].name : "");
    } else {
      setFormData((prev) => ({ ...prev, [name]: value.trim() }));
    }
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
    if (!formData.password || formData.password.length < 6) {
      newErrors.password =
        "Le mot de passe doit comporter au moins 6 caractères.";
      isValid = false;
    }
    if (!formData.number1 || !/^\d{8}$/.test(formData.number1)) {
      newErrors.number1 =
        "Le premier numéro de téléphone doit comporter 8 chiffres.";
      isValid = false;
    }
    if (formData.number2 && !/^\d{8}$/.test(formData.number2)) {
      newErrors.number2 =
        "Le deuxième numéro de téléphone doit comporter 8 chiffres.";
      isValid = false;
    }
    if (!formData.location1) {
      newErrors.location1 = "Le premier gouvernorat est requis.";
      isValid = false;
    }
    if (formData.location2 && formData.location2 === formData.location1) {
      newErrors.location2 = "Les gouvernorats doivent être différents.";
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

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("password", formData.password);
    data.append("number1", formData.number1);
    if (formData.number2) data.append("number2", formData.number2);
    data.append("location1", formData.location1);
    if (formData.location2) data.append("location2", formData.location2);
    data.append("role", formData.role);
    if (formData.profileImage)
      data.append("profileImage", formData.profileImage);

    // Log FormData for debugging
    for (let pair of data.entries()) {
      console.log(`${pair[0]}: ${pair[1]}`);
    }

    try {
      const response = await fetch("http://localhost:5001/reg-auth/signup", {
        method: "POST",
        body: data,
      });
      const result = await response.json();
      if (response.ok) {
        setVerificationMessage(
          "Vérification de l'email envoyée ! Veuillez vérifier votre boîte de réception."
        );
        navigate("/login");
      } else {
        setErrors({ server: result.msg || "Une erreur est survenue." });
        setVerificationMessage(result.msg || "Une erreur est survenue.");
      }
    } catch (err) {
      setErrors({ server: "Erreur de connexion au serveur." });
      setVerificationMessage("Erreur de connexion au serveur.");
      console.error("Signup error:", err);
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
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
        </div>
      </div>
      <div className="right-section">
        <h2>Bonjour !</h2>
        <p>Inscrivez-vous pour commencer</p>
        {errors.server && <p className="error">{errors.server}</p>}
        <form id="signup-form" onSubmit={handleSubmit}>
          <div className="input-container">
            <FaUser className="icon" />
            <input
              className="input-sign-up"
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
              className="input-sign-up"
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>
          <div className="input-container">
            <FaLock className="icon" />
            <input
              className="input-sign-up"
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
              className="input-sign-up"
              type="tel"
              name="number1"
              placeholder="Téléphone 1"
              value={formData.number1}
              onChange={handleChange}
            />
            {errors.number1 && <p className="error">{errors.number1}</p>}
          </div>
          <div className="input-container">
            <FaPhone className="icon" />
            <input
              className="input-sign-up"
              type="tel"
              name="number2"
              placeholder="Téléphone 2 (facultatif)"
              value={formData.number2}
              onChange={handleChange}
            />
            {errors.number2 && <p className="error">{errors.number2}</p>}
          </div>
          <div className="input-container">
            <select
              name="location1"
              value={formData.location1}
              onChange={handleChange}
              required
            >
              <option value="">-- Sélectionner le 1er gouvernorat --</option>
              {governorates.map((gov, index) => (
                <option key={index} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
            {errors.location1 && <p className="error">{errors.location1}</p>}
          </div>
          <div className="input-container">
            <select
              name="location2"
              value={formData.location2}
              onChange={handleChange}
            >
              <option value="">
                -- Sélectionner le 2ème gouvernorat (facultatif) --
              </option>
              {governorates.map((gov, index) => (
                <option key={index} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
            {errors.location2 && <p className="error">{errors.location2}</p>}
          </div>
          <div className="input-container">
            <input
              className="input-sign-up"
              type="file"
              id="profileImage"
              name="profileImage"
              accept="image/*"
              onChange={handleChange}
            />
            <label htmlFor="profileImage" className="file-label">
              <FaImage className="icon" />
              Choisir une photo de profil
            </label>
            {selectedFileName && (
              <p className="file-name">
                Fichier sélectionné : {selectedFileName}
              </p>
            )}
            {errors.profileImage && (
              <p className="error">{errors.profileImage}</p>
            )}
          </div>
          <div className="input-container">
            <FaBriefcase className="icon" />
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">-- Choisir un rôle --</option>
              <option value="particulier">Particulier</option>
              <option value="entreprise">Organisation</option>
            </select>
            {errors.role && <p className="error">{errors.role}</p>}
          </div>
          <button type="submit">S'inscrire</button>
        </form>
        {verificationMessage && (
          <p className="verification-message">{verificationMessage}</p>
        )}
        <button className="google-signin">
          <FcGoogle className="google-icon" /> S'inscrire avec Google
        </button>
        <a href="/login">Déjà un compte ? Connectez-vous</a>
      </div>
    </div>
  );
};

export default SignUp;
