/*import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ProfileCard.css";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaLock } from "react-icons/fa";

const ProfileCard = ({ onEditProfile, onChangePassword }) => {
  const [profileData, setProfileData] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5001/reg-auth/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setProfileData(response.data);
      } catch (error) {
        setError("Failed to fetch profile data");
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!profileData) {
    return <p className="loading-message">Loading profile...</p>;
  }

  // Base URL for profile image
  const imageUrl = profileData.profileImage
    ? `http://localhost:5001${profileData.profileImage}`
    : "https://via.placeholder.com/100?text=Profile";

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
        <div className="profile-picture">
          <img
            src={imageUrl}
            alt="Profile"
            className="profile-image"
            onError={(e) =>
              (e.target.src = "https://via.placeholder.com/100?text=Profile")
            }
          />
        </div>
        <div className="profile-details">
          <h1 className="profile-name">{profileData.name}</h1>
          <p className="profile-email">{profileData.email}</p>
          <span className="profile-tag">{profileData.role}</span>
        </div>
        <div
          className="profile-settings"
          onClick={() => setShowMenu(!showMenu)}
        >
          <IoSettingsOutline />
          {showMenu && (
            <div className="settings-menu">
              <button onClick={onEditProfile}>
                <FaUser /> Profile Settings
              </button>
              <button onClick={onChangePassword}>
                <FaLock /> Password
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="form-section">
        <div className="form-row">
          <div className="form-field">
            <label>Nom Complet</label>
            <input type="text" value={profileData.name} readOnly />
          </div>
          <div className="form-field">
            <label>Rôle</label>
            <input type="text" value={profileData.role} readOnly />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Téléphone 1</label>
            <input type="text" value={profileData.number[0] || ""} readOnly />
          </div>
          <div className="form-field">
            <label>Téléphone 2</label>
            <input
              type="text"
              value={profileData.number[1] || "Non défini"}
              readOnly
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Gouvernorat 1</label>
            <input type="text" value={profileData.location[0] || ""} readOnly />
          </div>
          <div className="form-field">
            <label>Gouvernorat 2</label>
            <input
              type="text"
              value={profileData.location[1] || "Non défini"}
              readOnly
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;*/

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./ProfileCard.css";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaLock } from "react-icons/fa";

const ProfileCard = ({ onEditProfile, onChangePassword }) => {
  const [profileData, setProfileData] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      try {
        const response = await axios.get(
          "http://localhost:5001/reg-auth/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setProfileData(response.data);
      } catch (error) {
        setError("Failed to fetch profile data");
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!profileData) {
    return <p className="loading-message">Loading profile...</p>;
  }

  // Base URL for profile image
  const imageUrl = profileData.profileImage
    ? `http://localhost:5001${profileData.profileImage}`
    : "https://via.placeholder.com/100?text=Profile";

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
        <div className="profile-picture">
          <img
            src={imageUrl}
            alt="Profile"
            className="profile-image"
            onError={(e) =>
              (e.target.src = "https://via.placeholder.com/100?text=Profile")
            }
          />
        </div>
        <div className="profile-details">
          <h1 className="profile-name">Bonjour, {profileData.name}</h1>
          <p className="profile-email">{profileData.email}</p>
          <span className="profile-tag">{profileData.role}</span>
          <div className="reserve-section">
            <p className="reserve-prompt">Voulez-vous réserver ?</p>
            <button
              className="reserve-button"
              onClick={() => navigate("/particulier")}
            >
              Réserver maintenant
            </button>
          </div>
        </div>
        <div
          className="profile-settings"
          onClick={() => setShowMenu(!showMenu)}
        >
          <IoSettingsOutline />
          {showMenu && (
            <div className="settings-menu">
              <button onClick={onEditProfile}>
                <FaUser /> Profile Settings
              </button>
              <button onClick={onChangePassword}>
                <FaLock /> Password
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="form-section">
        <div className="form-row">
          <div className="form-field">
            <label>Nom Complet</label>
            <input type="text" value={profileData.name} readOnly />
          </div>
          <div className="form-field">
            <label>Rôle</label>
            <input type="text" value={profileData.role} readOnly />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Téléphone 1</label>
            <input type="text" value={profileData.number[0] || ""} readOnly />
          </div>
          <div className="form-field">
            <label>Téléphone 2</label>
            <input
              type="text"
              value={profileData.number[1] || "Non défini"}
              readOnly
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Gouvernorat 1</label>
            <input type="text" value={profileData.location[0] || ""} readOnly />
          </div>
          <div className="form-field">
            <label>Gouvernorat 2</label>
            <input
              type="text"
              value={profileData.location[1] || "Non défini"}
              readOnly
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
