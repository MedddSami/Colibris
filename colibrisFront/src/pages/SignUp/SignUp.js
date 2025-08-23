import React, { useState, useEffect, useRef } from "react";
import { FaUser, FaEnvelope, FaLock, FaPhone, FaImage } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./SignUp.css";

const logo1 = require("../../assets/images/logo1.png");

const SignUp = () => {
  const navigate = useNavigate();
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    number1: "",
    number2: "",
    location: "",
    latitude: "",
    longitude: "",
    role: "",
    profileImage: null,
  });

  const [errors, setErrors] = useState({});
  const [toasts, setToasts] = useState([]);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const addToast = (message, type = "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 5000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  useEffect(() => {
    if (showMap && mapContainerRef.current && !mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: [36.866667, 10.166667],
        zoom: 8,
        layers: [
          L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution:
              '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          }),
        ],
      });

      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: require("leaflet/dist/images/marker-icon-2x.png"),
        iconUrl: require("leaflet/dist/images/marker-icon.png"),
        shadowUrl: require("leaflet/dist/images/marker-shadow.png"),
      });

      mapRef.current.on("click", async (e) => {
        const { lat, lng } = e.latlng;
        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng]).addTo(mapRef.current);
        }

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
            {
              headers: {
                "User-Agent": "YourAppName/1.0 (your.email@example.com)",
              },
            }
          );
          const data = await response.json();
          const location = data.display_name || `${lat}, ${lng}`;

          setFormData((prev) => ({
            ...prev,
            location,
            latitude: lat.toString(),
            longitude: lng.toString(),
          }));
          setErrors((prev) => ({ ...prev, location: "" }));
        } catch (error) {
          console.error("Error reverse geocoding:", error);
          setErrors((prev) => ({
            ...prev,
            location:
              "Erreur lors de la récupération de la localisation. Veuillez réessayer.",
          }));
        }
      });

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 0);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [showMap]);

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
          addToast("Images uniquement (jpeg, jpg, png, gif)");
          return;
        }
        if (files[0].size > 5 * 1024 * 1024) {
          addToast("L'image doit être inférieure à 5 Mo");
          return;
        }
      }
      setFormData((prev) => ({ ...prev, profileImage: files[0] }));
      setSelectedFileName(files[0] ? files[0].name : "");
    } else {
      // Allow spaces in the name field, trim other fields
      const newValue = name === "name" ? value : value.trim();
      setFormData((prev) => ({ ...prev, [name]: newValue }));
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
    if (!formData.location) {
      newErrors.location = "La localisation est requise.";
      isValid = false;
    }
    if (!formData.role) {
      newErrors.role = "Le rôle est requis.";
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
    if (!validateForm()) return;

    setIsLoading(true);
    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("password", formData.password);
    data.append("number1", formData.number1);
    if (formData.number2) data.append("number2", formData.number2);
    data.append("location", formData.location);
    data.append("latitude", formData.latitude);
    data.append("longitude", formData.longitude);
    data.append("role", formData.role);
    if (formData.profileImage)
      data.append("profileImage", formData.profileImage);

    try {
      const response = await fetch("http://localhost:5001/reg-auth/signup", {
        method: "POST",
        body: data,
      });
      const result = await response.json();
      if (response.ok) {
        addToast(
          "Vérification de l'email envoyée ! Veuillez vérifier votre boîte de réception.",
          "success"
        );
        setTimeout(() => navigate("/login"), 2000);
      } else {
        let errorMsg =
          result.msg || "Une erreur s'est produite lors de l'inscription.";
        if (errorMsg.includes("Phone number")) {
          const phoneNumber = errorMsg.match(/'(\d{8})'/)[1];
          const field =
            formData.number1 === phoneNumber ? "number1" : "number2";
          setErrors((prev) => ({
            ...prev,
            [field]: `Le numéro ${phoneNumber} est déjà utilisé.`,
          }));
          addToast(`Le numéro ${phoneNumber} est déjà utilisé.`);
        } else if (errorMsg.includes("Email")) {
          setErrors((prev) => ({
            ...prev,
            email: "Cet e-mail est déjà utilisé.",
          }));
          addToast("Cet e-mail est déjà utilisé.");
        } else {
          addToast(errorMsg);
        }
      }
    } catch (err) {
      addToast("Erreur de connexion au serveur.");
      console.error("Signup error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMap = () => {
    setShowMap((prev) => !prev);
  };

  return (
    <div className="su-page">
      <div className="su-toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`su-toast su-toast-${toast.type}`}>
            <span>{toast.message}</span>
            <button
              className="su-toast-close"
              onClick={() => removeToast(toast.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <div className="su-logo-wrapper">
        <img src={logo1} alt="Logo" className="su-logo-image" />
      </div>
      <div className="su-form-wrapper">
        <h2>Bonjour !</h2>
        <p>Inscrivez-vous pour commencer</p>
        <form className="su-form" onSubmit={handleSubmit}>
          <div className="su-input-group">
            <FaUser className="su-icon" />
            <input
              className="su-input-field"
              type="text"
              name="name"
              placeholder="Nom Prénom"
              value={formData.name}
              onChange={handleChange}
              onKeyDown={(e) => console.log("Key pressed:", e.key, e.keyCode)}
            />
            {errors.name && <p className="su-error">{errors.name}</p>}
          </div>
          <div className="su-input-group">
            <FaEnvelope className="su-icon" />
            <input
              className="su-input-field"
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p className="su-error">{errors.email}</p>}
          </div>
          <div className="su-input-group">
            <FaLock className="su-icon" />
            <input
              className="su-input-field"
              type="password"
              name="password"
              placeholder="Mot de passe"
              value={formData.password}
              onChange={handleChange}
            />
            {errors.password && <p className="su-error">{errors.password}</p>}
          </div>
          <div className="su-input-group">
            <FaPhone className="su-icon" />
            <input
              className="su-input-field"
              type="tel"
              name="number1"
              placeholder="Téléphone 1"
              value={formData.number1}
              onChange={handleChange}
            />
            {errors.number1 && <p className="su-error">{errors.number1}</p>}
          </div>
          <div className="su-input-group">
            <FaPhone className="su-icon" />
            <input
              className="su-input-field"
              type="tel"
              name="number2"
              placeholder="Téléphone 2 (facultatif)"
              value={formData.number2}
              onChange={handleChange}
            />
            {errors.number2 && <p className="su-error">{errors.number2}</p>}
          </div>
          <div className="su-input-group">
            <button type="button" onClick={toggleMap} className="su-map-button">
              {showMap
                ? "Cacher la carte"
                : "Choisir la localisation sur la carte"}
            </button>
            {formData.location && (
              <p className="su-selected-location">
                Localisation sélectionnée : {formData.location}
              </p>
            )}
            {errors.location && <p className="su-error">{errors.location}</p>}
          </div>
          {showMap && (
            <div
              id="map"
              className="su-map-wrapper"
              ref={mapContainerRef}
            ></div>
          )}
          <div className="su-input-group">
            <input
              className="su-input-field"
              type="file"
              id="profileImage"
              name="profileImage"
              accept="image/*"
              onChange={handleChange}
            />
            <label htmlFor="profileImage" className="su-file-button">
              <FaImage className="su-icon" />
              Choisir une photo de profil
            </label>
            {selectedFileName && (
              <p className="su-selected-location">
                Fichier sélectionné : {selectedFileName}
              </p>
            )}
            {errors.profileImage && (
              <p className="su-error">{errors.profileImage}</p>
            )}
          </div>
          <div className="su-role-group">
            <p className="su-role-label">Vous êtes :</p>
            <div className="su-radio-options">
              <label className="su-radio-option">
                <input
                  type="radio"
                  name="role"
                  value="particulier"
                  checked={formData.role === "particulier"}
                  onChange={handleChange}
                />
                <span>Particulier</span>
              </label>
              <label className="su-radio-option">
                <input
                  type="radio"
                  name="role"
                  value="entreprise"
                  checked={formData.role === "entreprise"}
                  onChange={handleChange}
                />
                <span>Organisation</span>
              </label>
            </div>
            {errors.role && <p className="su-error">{errors.role}</p>}
          </div>
          <button type="submit" disabled={isLoading}>
            {isLoading ? <span className="su-spinner"></span> : "S'inscrire"}
          </button>
        </form>
        <a href="/login">Déjà un compte ? Connectez-vous</a>
      </div>
    </div>
  );
};

export default SignUp;
