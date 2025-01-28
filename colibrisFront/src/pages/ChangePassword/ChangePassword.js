import React, { useState } from "react";
import "./ChangePassword.css";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../../contexts/ProfileContext";

const ProfileCard = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  // Déclaration de l'objet contenant les données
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

export default ProfileCard;
