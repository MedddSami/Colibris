import React, { useState } from "react";
import "./ProfileCard.css";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaLock } from "react-icons/fa"; // Icônes pour Profile et Password
import { useNavigate } from "react-router-dom";
import { useProfile } from "../../contexts/ProfileContext";

const ProfileCard = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);

  // Déclaration de l'objet contenant les données
  const { profileData } = useProfile();
  const handleMenuClick = (option) => {
    setShowMenu(false);
    if (option === "Profile Settings") {
      navigate("/EditProfile", { state: profileData });
    }
    else{
      navigate("/ChangePassword", { state: profileData });
    }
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
        <div
          className="profile-settings"
          onClick={() => setShowMenu(!showMenu)}
        >
          <IoSettingsOutline />
          {showMenu && (
            <div className="settings-menu">
              <button onClick={() => handleMenuClick("Profile Settings")}>
                <FaUser /> Profile Settings
              </button>
              <button onClick={() => handleMenuClick("Password")}>
                <FaLock /> Password
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="form-section">
        <div className="form-row">
          <div className="form-field">
            <label>First Name</label>
            <input type="text" value={profileData.firstName} readOnly />
          </div>
          <div className="form-field">
            <label>Last Name</label>
            <input type="text" value={profileData.lastName} readOnly />
          </div>
          <div className="form-field">
            <label>Occupation</label>
            <input type="text" value={profileData.occupation} readOnly />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Phone Number</label>
            <input type="text" value={profileData.phoneNumber} readOnly />
          </div>
          <div className="form-field">
            <label>Address</label>
            <input type="text" value={profileData.address} readOnly />
          </div>
          <div className="form-field">
            <label>Date of Birth</label>
            <input type="date" value={profileData.dateOfBirth} readOnly />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;

