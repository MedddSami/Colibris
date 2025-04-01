/*import React, { useState } from "react";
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
      {/* Contenu principal sans SideBar */ /*}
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

          {/* Save button outside the form */ /*}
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

export default EditProfile;*/

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./EditProfile.css";

const EditProfile = ({ onBack }) => {
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    number: "",
    location: "",
    role: "",
  });

  const [loading, setLoading] = useState(true);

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
        setLoading(false);
      } catch (error) {
        console.error("Error fetching profile:", error);
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input change for form data
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData({ ...profileData, [name]: value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("No token found");
      return;
    }

    try {
      console.log("Sending data:", profileData); // Debugging line

      const response = await axios.put(
        "http://localhost:5001/reg-auth/profile",
        {
          name: profileData.name,
          number: profileData.number,
          location: profileData.location,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("Response received:", response.data); // Debugging line

      alert("Profile updated successfully!");
      onBack(); // Navigate back to the profile page
    } catch (error) {
      console.error(
        "Error updating profile:",
        error.response?.data || error.message
      );
      alert("Failed to update profile. Please try again.");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="profile-container">
      <div className="main-content">
        <div className="header-banner"></div>
        <div className="profile-content">
          <div className="profile-details">
            <h1 className="profile-name">{profileData.name}</h1>
            <p className="profile-email">{profileData.email}</p>
            <span className="profile-tag">{profileData.role}</span>
          </div>
        </div>

        <form className="form-section" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-field">
              <label>Nom Complet</label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label>Phone Number</label>
              <input
                type="text"
                name="number"
                value={profileData.number}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Location</label>
              <input
                type="text"
                name="location"
                value={profileData.location}
                onChange={handleChange}
              />
            </div>
            <div className="form-field">
              <label>Role</label>
              <input
                type="text"
                name="role"
                value={profileData.role}
                readOnly
              />
            </div>
          </div>
        </form>

        <div className="save-button-container">
          <button type="button" className="save-button" onClick={handleSubmit}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
