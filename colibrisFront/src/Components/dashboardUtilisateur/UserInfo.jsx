import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './UserInfo.css';
import DeleteConfirmation from './DeleteConfirmation';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const UserInfo = ({ user, setUser }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showUpdateConfirmModal, setShowUpdateConfirmModal] = useState(false);
    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const [formData, setFormData] = useState({
        name: user.name || '',
        email: user.email || '',
        number1: user.number?.[0] || '',
        number2: user.number?.[1] || '',
        location: user.location || '',
        latitude: user.latitude || '', // New field for latitude
        longitude: user.longitude || '', // New field for longitude
        points: user.points || 0,
        co2Saved: user.CO2Saved || 0,
        profileImage: null,
    });
    const [selectedFileName, setSelectedFileName] = useState('');

    // Fetch user data on component mount
    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setIsLoading(true);
                const response = await fetch('http://localhost:5001/user', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                    },
                });
                if (!response.ok) {
                    const text = await response.text();
                    throw new Error(`Échec de la récupération des données utilisateur: ${text}`);
                }
                const data = await response.json();
                setFormData({
                    name: data.name,
                    email: data.email,
                    number1: data.number[0] || '',
                    number2: data.number[1] || '',
                    location: data.location || '',
                    latitude: data.latitude || '', // Initialize latitude
                    longitude: data.longitude || '', // Initialize longitude
                    points: data.points || 0,
                    co2Saved: data.CO2Saved || 0,
                    profileImage: null,
                });
                setUser({ ...data, profileImage: data.profileImage || '' });
                setIsLoading(false);
            } catch (err) {
                console.error('Erreur de récupération:', err);
                setError(err.message);
                setIsLoading(false);
            }
        };
        fetchUserData();
    }, [setUser]);

    // Initialize map when showMap is true
    useEffect(() => {
        if (showMap && mapContainerRef.current && !mapRef.current) {
            mapRef.current = L.map(mapContainerRef.current, {
                center: [36.8065, 10.1815], // Center on Tunis, Tunisia
                zoom: 8,
                layers: [
                    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                    }),
                ],
            });

            // Set Leaflet icon paths
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
                iconUrl: require('leaflet/dist/images/marker-icon.png'),
                shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
            });

            mapRef.current.on('click', async (e) => {
                const { lat, lng } = e.latlng;
                if (markerRef.current) {
                    markerRef.current.setLatLng([lat, lng]);
                } else {
                    markerRef.current = L.marker([lat, lng]).addTo(mapRef.current);
                }

                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=fr`,
                        {
                            headers: {
                                'User-Agent': 'ColibrisApp/1.0 (contact@colibrisapp.com)',
                                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                            },
                        }
                    );
                    if (!response.ok) {
                        const text = await response.text();
                        throw new Error(`Échec de la récupération de la localisation: ${text}`);
                    }
                    const data = await response.json();
                    const location = data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                    setFormData((prev) => ({
                        ...prev,
                        location,
                        latitude: lat.toString(), // Store latitude
                        longitude: lng.toString(), // Store longitude
                    }));
                    setError(null);
                } catch (error) {
                    console.error('Erreur de géocodage inversé:', error);
                    setError('Erreur lors de la récupération de la localisation. Veuillez réessayer.');
                    toast.error('Erreur lors de la récupération de la localisation');
                    setFormData((prev) => ({
                        ...prev,
                        location: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                        latitude: lat.toString(),
                        longitude: lng.toString(),
                    }));
                }
            });

            setTimeout(() => {
                if (mapRef.current) {
                    mapRef.current.invalidateSize();
                }
            }, 0);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
                markerRef.current = null;
            }
        };
    }, [showMap]);

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'profileImage') {
            if (files[0]) {
                const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
                if (!validTypes.includes(files[0].type)) {
                    setError('Images uniquement (jpeg, jpg, png, gif)');
                    toast.error('Images uniquement (jpeg, jpg, png, gif)');
                    return;
                }
                if (files[0].size > 5 * 1024 * 1024) {
                    setError('L\'image doit être inférieure à 5 Mo');
                    toast.error('L\'image doit être inférieure à 5 Mo');
                    return;
                }
                setFormData((prev) => ({ ...prev, profileImage: files[0] }));
                setSelectedFileName(files[0].name);
            }
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setShowUpdateConfirmModal(true);
    };

    const confirmUpdate = async () => {
        try {
            const data = new FormData();
            data.append('name', formData.name);
            data.append('email', formData.email);
            data.append('number1', formData.number1);
            if (formData.number2) data.append('number2', formData.number2);
            data.append('location', formData.location);
            data.append('latitude', formData.latitude); // Append latitude
            data.append('longitude', formData.longitude); // Append longitude
            if (formData.profileImage) data.append('profileImage', formData.profileImage);

            const response = await fetch(`http://localhost:5001/update/${user._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                },
                body: data,
            });
            if (!response.ok) {
                const text = await response.text();
                throw new Error(`Échec de la mise à jour de l'utilisateur: ${text}`);
            }
            const result = await response.json();
            setUser({ ...user, ...result.user });
            setIsEditing(false);
            setShowUpdateConfirmModal(false);
            setSelectedFileName('');
            toast.success('Profil mis à jour avec succès !');
        } catch (err) {
            console.error('Erreur de mise à jour:', err);
            setError(err.message);
            toast.error(err.message);
        }
    };

    const handleDeleteAccount = async () => {
        try {
            const response = await fetch(`http://localhost:5001/delete/${user._id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                },
            });
            if (response.ok) {
                localStorage.removeItem('authToken');
                // Deletion confirmation is handled in DeleteConfirmation.jsx
            } else {
                const data = await response.json();
                setError(data.msg || 'Échec de la suppression du compte');
                toast.error(data.msg || 'Échec de la suppression du compte');
            }
        } catch (err) {
            setError('Erreur lors de la suppression du compte');
            toast.error('Erreur lors de la suppression du compte');
        }
        setIsDeleteModalOpen(false);
    };

    const toggleMap = () => {
        setShowMap((prev) => !prev);
    };

    if (isLoading) return <div>Chargement...</div>;
    if (error) return <div className="userinfo-error-message">{error}</div>;

    return (
        <div className="userinfo-container">
            <h2>Mes informations</h2>
            {isEditing ? (
                <form onSubmit={handleSubmit}>
                    <div className="userinfo-form-group">
                        <label>Nom complet</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="userinfo-form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="userinfo-form-group">
                        <label>Téléphone 1</label>
                        <input
                            type="tel"
                            name="number1"
                            value={formData.number1}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="userinfo-form-group">
                        <label>Téléphone 2 (optionnel)</label>
                        <input
                            type="tel"
                            name="number2"
                            value={formData.number2}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="userinfo-form-group">
                        <label>Localisation</label>
                        <button
                            type="button"
                            onClick={toggleMap}
                            className="userinfo-map-button"
                        >
                            {showMap
                                ? "Cacher la carte"
                                : "Choisir la localisation sur la carte"}
                        </button>
                        {formData.location && (
                            <p className="userinfo-selected-location">
                                Localisation sélectionnée : {formData.location}
                            </p>
                        )}
                        {showMap && (
                            <div
                                id="map"
                                className="userinfo-map-wrapper"
                                ref={mapContainerRef}
                            ></div>
                        )}
                    </div>

                    <div className="userinfo-form-group">
                        <label>Photo de profil</label>
                        <input
                            type="file"
                            name="profileImage"
                            accept="image/*"
                            onChange={handleChange}
                        />
                        {selectedFileName && (
                            <p className="userinfo-selected-location">
                                Fichier sélectionné : {selectedFileName}
                            </p>
                        )}
                    </div>

                    <div className="userinfo-form-actions">
                        <button type="button" onClick={() => setIsEditing(false)} className="userinfo-cancel-btn">
                            Annuler
                        </button>
                        <button type="submit" className="userinfo-save-btn">
                            Enregistrer
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <div className="userinfo-item">
                        <span className="userinfo-label">Email:</span>
                        <span className="userinfo-value">{formData.email}</span>
                    </div>

                    <div className="userinfo-item">
                        <span className="userinfo-label">Téléphone 1:</span>
                        <span className="userinfo-value">{formData.number1}</span>
                    </div>

                    {formData.number2 && (
                        <div className="userinfo-item">
                            <span className="userinfo-label">Téléphone 2:</span>
                            <span className="userinfo-value">{formData.number2}</span>
                        </div>
                    )}

                    <div className="userinfo-item">
                        <span className="userinfo-label">Localisation:</span>
                        <span className="userinfo-value">{formData.location}</span>
                    </div>

                    <div className="userinfo-item">
                        <span className="userinfo-label">Points:</span>
                        <span className="userinfo-value">{formData.points}</span>
                    </div>

                    <div className="userinfo-item">
                        <span className="userinfo-label">CO2 Évité:</span>
                        <span className="userinfo-value">{formData.co2Saved} kg</span>
                    </div>

                    <button
                        onClick={() => setIsEditing(true)}
                        className="userinfo-edit-btn"
                    >
                        ✏️ Modifier mes informations
                    </button>

                    <button
                        onClick={() => setIsDeleteModalOpen(true)}
                        className="userinfo-delete-btn"
                    >
                        🗑️ Supprimer mon compte
                    </button>
                </>
            )}

            <DeleteConfirmation
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteAccount}
            />

            {showUpdateConfirmModal && (
                <div className="userinfo-modal-overlay">
                    <div className="userinfo-modal">
                        <h3>Confirmer les modifications</h3>
                        <p>Êtes-vous sûr de vouloir enregistrer ces modifications ?</p>
                        <div className="userinfo-modal-actions">
                            <button
                                onClick={() => setShowUpdateConfirmModal(false)}
                                className="userinfo-cancel-btn"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmUpdate}
                                className="userinfo-save-btn"
                            >
                                Confirmer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <ToastContainer position="top-right" autoClose={2500} hideProgressBar closeOnClick pauseOnHover />
        </div>
    );
};

export default UserInfo;