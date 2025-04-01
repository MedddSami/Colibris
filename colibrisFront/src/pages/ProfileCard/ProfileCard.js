/*import React, { useState } from "react";
import "./ProfileCard.css";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaLock } from "react-icons/fa";
import { useProfile } from "../../contexts/ProfileContext";

const ProfileCard = ({ onEditProfile, onChangePassword }) => {
  const [showMenu, setShowMenu] = useState(false);
  const { profileData } = useProfile();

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
        <div className="profile-settings" onClick={() => setShowMenu(!showMenu)}>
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

export default ProfileCard;*/
import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ProfileCard.css";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUser, FaLock } from "react-icons/fa";

const ProfileCard = ({ onEditProfile, onChangePassword }) => {
  const [profileData, setProfileData] = useState(null);
  const [showMenu, setShowMenu] = useState(false); // ✅ FIX: Added missing state

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        console.error("No token found");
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
        console.error("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

  if (!profileData) {
    return <p>Loading profile...</p>;
  }

  return (
    <div className="profile-container">
      <div className="header-banner"></div>
      <div className="profile-content">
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
          {showMenu && ( // ✅ FIX: Now `showMenu` is properly defined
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
            <label>Role</label>
            <input type="text" value={profileData.role} readOnly />
          </div>
        </div>
        <div className="form-row">
          <div className="form-field">
            <label>Phone Number</label>
            <input type="text" value={profileData.number} readOnly />
          </div>
          <div className="form-field">
            <label>Location</label>
            <input type="text" value={profileData.location} readOnly />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
