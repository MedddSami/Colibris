import React, { useState } from 'react';
import './UserInfo.css';

const UserInfo = ({ user, setUser }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user.name,
        email: "foulen.fou@example.com",
        phone: "06 12 34 56 78",
        address: "123 Rue de la République, Paris"
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setUser({ ...user, name: formData.name });
        setIsEditing(false);
    };

    return (
        <div className="user-info">
            <h2>Mes informations</h2>

            {isEditing ? (
                <form onSubmit={handleSubmit}>
                    <div className="form-group-profile-user">
                        <label>Nom complet</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group-profile-user">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group-profile-user">
                        <label>Téléphone</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group-profile-user">
                        <label>Adresse</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group-profile-user">
                        <button type="button" onClick={() => setIsEditing(false)} className="cancel-btn">
                            Annuler
                        </button>
                        <button type="submit" className="save-btn">
                            Enregistrer
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <div className="info-item">
                        <span className="info-label">Email:</span>
                        <span className="info-value">{formData.email}</span>
                    </div>

                    <div className="info-item">
                        <span className="info-label">Téléphone:</span>
                        <span className="info-value">{formData.phone}</span>
                    </div>

                    <div className="info-item">
                        <span className="info-label">Adresse:</span>
                        <span className="info-value">{formData.address}</span>
                    </div>

                    <button
                        onClick={() => setIsEditing(true)}
                        className="edit-btn"
                    >
                        ✏️ Modifier mes informations
                    </button>
                </>
            )}
        </div>
    );
};

export default UserInfo;