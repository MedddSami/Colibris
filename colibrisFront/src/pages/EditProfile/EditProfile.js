import React, { useState } from "react";
import "./EditProfile.css";
import { CiCamera } from "react-icons/ci";
import { useProfile } from "../../contexts/ProfileContext";

const EditProfile = ({ onBack }) => { // Ajoutez onBack comme prop
  const { profileData, setProfileData } = useProfile();
  const [localProfileData, setLocalProfileData] = useState(profileData);

  // Handle input change for form data
  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalProfileData({ ...localProfileData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setProfileData({ ...localProfileData }); // Mettre à jour les données du profil
    onBack(); // Revenir à la vue Profile
  };

  return (
    <div className="profile-container">
      {/* Contenu principal sans SideBar */}
      <div className="main-content">
        <>
          <div className="header-banner"></div>
          <div className="profile-content">
            <div className="profile-details">
              <h1 className="profile-name">
                {localProfileData.firstName} {localProfileData.lastName}
              </h1>
              <p className="profile-email">{localProfileData.email}</p>
              <span className="profile-tag">{localProfileData.profileTag}</span>
            </div>
          </div>

          <form className="form-section" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-field">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={localProfileData.firstName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={localProfileData.lastName}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label>Phone Number</label>
                <input
                  type="text"
                  name="phoneNumber"
                  value={localProfileData.phoneNumber}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={localProfileData.address}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-field">
                <label>Occupation</label>
                <input
                  type="text"
                  name="occupation"
                  value={localProfileData.occupation}
                  onChange={handleChange}
                />
              </div>
              <div className="form-field">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={localProfileData.dateOfBirth}
                  onChange={handleChange}
                />
              </div>
            </div>
          </form>

          {/* Save button outside the form */}
          <div className="save-button-container">
            <button type="button" className="save-button" onClick={handleSubmit}>
              Save Changes
            </button>
          </div>
        </>
      </div>
    </div>
  );
};

export default EditProfile;