import React, { useState } from 'react';
import './ProfileHeader.css';

const ProfileHeader = ({ user }) => {
    const [profileImage, setProfileImage] = useState(user.profileImage);

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setProfileImage(event.target.result);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    return (
        <div className="profile-header">
            <div className="profile-greeting">
                <h1>Bonjour, <span>{user.name}</span></h1>
                <p className="user-status">{user.status}</p>
            </div>

            <div className="profile-image-container">
                <img src={profileImage} alt="Profile" className="profile-image" />
                <label htmlFor="profile-upload" className="edit-icon">
                    ✏️
                    <input
                        id="profile-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                    />
                </label>
            </div>
        </div>
    );
};

export default ProfileHeader;