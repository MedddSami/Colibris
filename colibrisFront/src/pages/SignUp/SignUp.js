import React, { useState, useEffect } from "react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaBriefcase,
} from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./SignUp.css";

const logo1 = require("../../assets/images/logo1.png");

const SignUp = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    number: "",
    location: "",
    role: "",
    //lat: 36.8065,
    //lng: 10.1815,
  });

  const [errors, setErrors] = useState({});
  const [verificationMessage, setVerificationMessage] = useState("");
  const [governorates, setGovernorates] = useState([]);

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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    if (!formData.number || !/^\d{8}$/.test(formData.number)) {
      newErrors.numer = "Le numéro de téléphone doit comporter 8 chiffres.";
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

    try {
      const response = await fetch("http://localhost:5001/reg-auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      console.log(formData);
      const result = await response.json();
      if (response.ok) {
        setVerificationMessage(
          "Vérification de l'email envoyée ! Veuillez vérifier votre boîte de réception."
        );
        navigate("/login");
      } else {
        setVerificationMessage(result.msg || "Une erreur est survenue.");
      }
    } catch (err) {
      setVerificationMessage("Une erreur est survenue.");
      console.error("Signup error:", err);
    }
  };

  const MapClickHandler = () => {
    useMapEvents({
      click(e) {
        setFormData((prev) => ({
          ...prev,
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        }));
      },
    });
    return null;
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
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p className="error">{errors.email}</p>}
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
              name="number"
              placeholder="Téléphone"
              value={formData.number}
              onChange={handleChange}
            />
            {errors.number && <p className="error">{errors.number}</p>}
          </div>
          <div className="input-container">
            <select
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            >
              <option value="">-- Sélectionner un gouvernorat --</option>
              {governorates.map((gov, index) => (
                <option key={index} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
            {errors.location && <p className="error">{errors.location}</p>}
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
          {/*
          <div className="map-section">
            <MapContainer
              center={[formData.lat, formData.lng]}
              zoom={7}
              style={{ height: "200px", width: "100%" }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[formData.lat, formData.lng]}>
                <Popup>Votre position</Popup>
              </Marker>
              <MapClickHandler />
            </MapContainer>
            <p>
              Latitude: {formData.lat.toFixed(4)}, Longitude:{" "}
              {formData.lng.toFixed(4)}
            </p>
          </div>
          */}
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
