/*import React, { useState } from "react";
import "./ChangePassword.css";
import { useProfile } from "../../contexts/ProfileContext";

const ChangePassword = ({ onBack }) => { // Ajoutez onBack comme prop
  const { profileData } = useProfile();

  // États pour les champs de mot de passe
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleSaveChanges = () => {
    // Logique à exécuter lors du clic sur "Save Changes"
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      alert("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    alert("Changements sauvegardés avec succès !");
    // Ajouter ici la logique pour enregistrer les modifications (API, contexte, etc.)

    onBack(); // Revenir à la vue Profile
  };

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
        <div className="profile-details">
          <h1 className="profile-name">
            {profileData.firstName} {profileData.lastName}
          </h1>
          <p className="profile-email">{profileData.email}</p>
          <span className="profile-tag">{profileData.profileTag}</span>
        </div>
      </div>
      <div className="Password-form-section">
        <div className="form-row">
          <div className="form-field">
            <label>Mot de passe actuel</label>
            <input 
              type="password" 
              value={currentPassword} 
              onChange={(e) => setCurrentPassword(e.target.value)} 
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Nouveau mot de passe</label>
            <input 
              type="password" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Confirmer le nouveau mot de passe</label>
            <input 
              type="password" 
              value={confirmNewPassword} 
              onChange={(e) => setConfirmNewPassword(e.target.value)} 
            />
          </div>
        </div>
        <div className="save-button-container">
          <button 
            className="save-changes-button" 
            onClick={handleSaveChanges}
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;*/

import React, { useState } from "react";
import axios from "axios";
import "./ChangePassword.css";
import { useProfile } from "../../contexts/ProfileContext";

const ChangePassword = ({ onBack }) => {
  const { profileData } = useProfile();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSaveChanges = async () => {
    setError("");
    setSuccess("");

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("Vous devez être connecté.");
        return;
      }

      const response = await axios.put(
        "http://localhost:5001/reg-auth/update-password",
        {
          actualPassword: currentPassword,
          newPassword,
          confirmNewPassword,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess(response.data.msg);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");

      setTimeout(() => {
        onBack(); // Revenir à la vue Profile après succès
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.msg || "Une erreur est survenue.");
    }
  };

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
        <div className="profile-details">
          <h1 className="profile-name">{profileData.name}</h1>
          <p className="profile-email">{profileData.email}</p>
          <span className="profile-tag">{profileData.role}</span>
        </div>
      </div>
      <div className="Password-form-section">
        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <div className="form-row">
          <div className="form-field">
            <label>Mot de passe actuel</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Nouveau mot de passe</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Confirmer le nouveau mot de passe</label>
            <input
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
          </div>
        </div>
        <div className="save-button-container">
          <button className="save-changes-button" onClick={handleSaveChanges}>
            Save Changes
          </button>
          <button className="back-button" onClick={onBack}>
            Retour
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
