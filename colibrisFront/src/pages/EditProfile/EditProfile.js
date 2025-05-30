import React, { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import "./EditProfile.css";
import { CiCamera } from "react-icons/ci";

const EditProfile = ({ onBack }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    number1: "",
    number2: "",
    location1: "",
    location2: "",
    role: "",
  });
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5001/reg-auth/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const { name, email, number, location, role, profileImage } =
          response.data;
        setFormData({
          name: name || "",
          email: email || "",
          number1: number[0] || "",
          number2: number[1] || "",
          location1: location[0] || "",
          location2: location[1] || "",
          role: role || "",
        });
        setImagePreview(
          profileImage ? `http://localhost:5001${profileImage}` : ""
        );
        setLoading(false);
      } catch (error) {
        setError("Failed to fetch profile data");
        console.error("Error fetching profile:", error);
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle text input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle file input change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Validate form inputs
  const validateForm = () => {
    if (
      !formData.name ||
      !formData.email ||
      !formData.number1 ||
      !formData.location1
    ) {
      setError(
        "Veuillez renseigner tous les champs requis: nom, email, numéro 1, gouvernorat 1"
      );
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Email invalide");
      return false;
    }
    if (
      !/^\d{8}$/.test(formData.number1) ||
      (formData.number2 && !/^\d{8}$/.test(formData.number2))
    ) {
      setError("Chaque numéro doit comporter 8 chiffres");
      return false;
    }
    if (formData.number2 && formData.number2 === formData.number1) {
      setError("Les numéros de téléphone doivent être différents");
      return false;
    }
    if (formData.location2 && formData.location2 === formData.location1) {
      setError("Les gouvernorats doivent être différents");
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    const token = localStorage.getItem("authToken");
    if (!token) {
      setError("No authentication token found");
      return;
    }

    // Decode token to get userId
    let userId;
    try {
      const decoded = jwtDecode(token);
      userId = decoded.user?.id;
      if (!userId) {
        setError("User ID not found in token");
        console.error("Token payload:", decoded);
        return;
      }
      console.log("Decoded token:", decoded); // Debugging
    } catch (error) {
      setError("Invalid authentication token");
      console.error("Error decoding token:", error);
      return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("number1", formData.number1);
    if (formData.number2) data.append("number2", formData.number2);
    data.append("location1", formData.location1);
    if (formData.location2) data.append("location2", formData.location2);
    if (profileImage) data.append("profileImage", profileImage);

    try {
      // Debugging: Log FormData contents
      for (let [key, value] of data.entries()) {
        console.log(`${key}: ${value}`);
      }

      const response = await axios.put(
        `http://localhost:5001/update/${userId}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
      alert("Profil mis à jour avec succès !");
      onBack();
    } catch (error) {
      const errorMsg =
        error.response?.data?.msg ||
        "Échec de la mise à jour du profil. Veuillez réessayer.";
      setError(errorMsg);
      console.error(
        "Error updating profile:",
        error.response?.data || error.message
      );
    }
  };

  if (loading) return <p className="loading-message">Chargement...</p>;
  if (error && !formData.name) return <p className="error-message">{error}</p>;

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
        <div className="profile-picture">
          <img
            src={imagePreview || "https://via.placeholder.com/100?text=Profile"}
            alt="Profile"
            className="profile-image"
            onError={(e) =>
              (e.target.src = "https://via.placeholder.com/100?text=Profile")
            }
          />
          <label htmlFor="profileImage" className="edit-photo-button">
            <CiCamera />
            <input
              type="file"
              id="profileImage"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "none" }}
            />
          </label>
        </div>
        <div className="profile-details">
          <h1 className="profile-name">{formData.name}</h1>
          <p className="profile-email">{formData.email}</p>
          <span className="profile-tag">{formData.role}</span>
        </div>
      </div>
      <form className="form-section" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-field">
            <label>Nom Complet</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>
          <div className="form-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Téléphone 1</label>
            <input
              type="text"
              name="number1"
              value={formData.number1}
              onChange={handleChange}
            />
          </div>
          <div className="form-field">
            <label>Téléphone 2 (optionnel)</label>
            <input
              type="text"
              name="number2"
              value={formData.number2}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Gouvernorat 1</label>
            <input
              type="text"
              name="location1"
              value={formData.location1}
              onChange={handleChange}
            />
          </div>
          <div className="form-field">
            <label>Gouvernorat 2 (optionnel)</label>
            <input
              type="text"
              name="location2"
              value={formData.location2}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Rôle</label>
            <input type="text" name="role" value={formData.role} readOnly />
          </div>
        </div>
        {error && <p className="error-message">{error}</p>}
        <div className="save-button-container">
          <button type="submit" className="save-button">
            Enregistrer
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
