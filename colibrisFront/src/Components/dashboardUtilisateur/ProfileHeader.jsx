import React, { useState, useEffect, useCallback } from 'react';
import './ProfileHeader.css';
import axios from 'axios';

const ProfileHeader = ({ user }) => {
    const [profileImage, setProfileImage] = useState(user.profileImage ? `http://localhost:5001${user.profileImage}` : '/images/placeholder.jpg');
    const [errorCount, setErrorCount] = useState(0);
    const maxErrorRetries = 3; // Prevent infinite onError loops

    // Fetch user data on mount to ensure latest profile image
    const fetchUserData = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:5001/user', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('authToken')}`,
                },
            });
            console.log('Fetched user data:', response.data); // Debug log
            if (response.data.profileImage) {
                setProfileImage(`http://localhost:5001${response.data.profileImage}`);
                setErrorCount(0);
            } else {
                setProfileImage('/images/placeholder.jpg');
            }
        } catch (err) {
            console.error('Error fetching user data:', err.response?.data || err.message);
            setProfileImage('/images/placeholder.jpg');
        }
    }, []);

    useEffect(() => {
        fetchUserData();
    }, [fetchUserData]);

    const handleImageChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!validTypes.includes(e.target.files[0].type)) {
                alert('Images uniquement (jpeg, jpg, png, gif)');
                return;
            }
            if (e.target.files[0].size > 5 * 1024 * 1024) {
                alert('L\'image doit être inférieure à 5 Mo');
                return;
            }
            const reader = new FileReader();
            reader.onload = async (event) => {
                const newImage = event.target.result;
                setProfileImage(newImage); // Show preview immediately

                // Update profile image in backend
                try {
                    const formData = new FormData();
                    formData.append('profileImage', e.target.files[0]);
                    formData.append('name', user.name || '');
                    formData.append('email', user.email || '');
                    formData.append('number1', user.number && user.number[0] ? user.number[0] : '');
                    formData.append('location', user.location || '');
                    if (user.number && user.number[1]) {
                        formData.append('number2', user.number[1]);
                    }

                    const response = await axios.put(`http://localhost:5001/update/${user._id}`, formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                            Authorization: `Bearer ${localStorage.getItem('authToken')}`,
                        },
                    });

                    console.log('Update response:', response.data); // Debug log
                    if (response.status === 200 && response.data.user.profileImage) {
                        setProfileImage(`http://localhost:5001${response.data.user.profileImage}`);
                        setErrorCount(0);
                    } else {
                        throw new Error('No profile image in response');
                    }
                } catch (err) {
                    console.error('Error updating profile image:', err.response?.data || err.message);
                    alert('Erreur lors de la mise à jour de l\'image');
                    setProfileImage(user.profileImage ? `http://localhost:5001${user.profileImage}` : '/images/placeholder.jpg');
                }
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleImageError = (e) => {
        if (errorCount < maxErrorRetries) {
            setErrorCount((prev) => prev + 1);
            console.warn(`Image load error, retry ${errorCount + 1}/${maxErrorRetries}`);
            e.target.src = '/images/placeholder.jpg';
        }
    };

    return (
        <div className="profile-header">
            <div className="profile-greeting">
                <h1>Bonjour, <span>{user.name}</span></h1>
                <p className="user-status">{user.status}</p>
            </div>

            <div className="profile-image-container">
                <img
                    src={profileImage}
                    alt="Profile"
                    className="profile-image"
                    onError={handleImageError}
                />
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
            <div className="profile-badge">{user.badge || 'Member'}</div>
        </div>
    );
};

export default ProfileHeader;