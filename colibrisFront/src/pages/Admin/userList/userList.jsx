import React, { useState, useEffect } from "react";
import { Users, MapPin } from "lucide-react";
import "./userList.css";

const UsersList = () => {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("authToken");
        if (!token) {
          console.error("No token found. Please log in again.");
          return;
        }

        const response = await fetch("http://localhost:5001/admin/all-users", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch users: ${response.statusText}`);
        }

        const data = await response.json();
        if (Array.isArray(data)) {
          const formattedUsers = data.map((user) => {
            const phone1 = Array.isArray(user.number) && user.number[0] ? user.number[0] : 'N/A';
            const phone2 = Array.isArray(user.number) && user.number[1] ? user.number[1] : 'N/A';
            const googleMapsUrl = user.latitude && user.longitude
              ? `https://www.google.com/maps?q=${user.latitude},${user.longitude}`
              : 'Inconnu';

            return {
              _id: user._id,
              name: user.name || 'N/A',
              email: user.email || 'N/A',
              phone1,
              phone2,
              location: user.location || 'N/A',
              googleMapsUrl,
              latitude: user.latitude,
              longitude: user.longitude,
              badge: user.badge || 'N/A',
              points: user.points || 0,
              profileImage: user.profileImage || '',
            };
          });

          setUtilisateurs(formattedUsers);
        } else {
          console.error("La réponse de l'API n'est pas un tableau :", data);
          setUtilisateurs([]);
        }
      } catch (error) {
        console.error("Erreur lors du chargement des utilisateurs:", error);
      }
    };

    fetchUsers();
  }, []);

  const utilisateursFiltres = Array.isArray(utilisateurs)
    ? utilisateurs.filter(
      (user) =>
        (user.name?.toLowerCase().includes(recherche.toLowerCase()) || '') ||
        (user.email?.toLowerCase().includes(recherche.toLowerCase()) || '') ||
        (user.phone1?.includes(recherche) || '') ||
        (user.phone2 !== 'N/A' && user.phone2?.includes(recherche) || '') ||
        (user.location?.toLowerCase().includes(recherche.toLowerCase()) || '') ||
        (user.badge?.toLowerCase().includes(recherche.toLowerCase()) || '') ||
        (String(user.points)?.includes(recherche) || '')
    )
    : [];

  return (
    <div className="users-list-container">
      <div className="users-header">
        <h2>
          <Users className="header-icon" /> Liste des Utilisateurs
        </h2>
        <input
          type="text"
          placeholder="Rechercher un utilisateur..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="users-grid">
        {utilisateursFiltres.map((user) => (
          <div key={user._id} className="user-card">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={`${user.name}'s profile`}
                className="user-image"
                onError={(e) => {
                  console.error(`Failed to load image for ${user.name}: ${user.profileImage}`);
                  e.target.onerror = null; // Prevent infinite loop
                  e.target.src = '/default-avatar.png'; // Set a default image
                  e.target.alt = 'Image non disponible';
                }}
              />
            ) : (
              <div className="user-image">
                <img
                  src="/default-avatar.png"
                  alt="Default profile"
                  className="default-avatar"
                />
              </div>
            )}
            <div className="user-info">
              <p><strong>Nom:</strong> {user.name}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Téléphone 1:</strong> {user.phone1}</p>
              <p><strong>Téléphone 2:</strong> {user.phone2}</p>
              <p><strong>Adresse:</strong> {user.location}</p>
              <p><strong>Points:</strong> {user.points}</p>
              <p>
                <strong>Badge:</strong> <span className="user-badge">{user.badge}</span>
              </p>
              <p>
                <strong>Localisation:</strong>{' '}
                {user.latitude && user.longitude ? (
                  <a
                    href={user.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="maps-button"
                  >
                    <MapPin size={16} className="maps-icon" />
                  </a>
                ) : (
                  <span>Coordonnées manquantes</span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      {utilisateursFiltres.length === 0 && (
        <div className="no-results">Aucun utilisateur trouvé</div>
      )}
    </div>
  );
};

export default UsersList;