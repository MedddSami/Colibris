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
            // Split phone numbers
            const phone1 = Array.isArray(user.number) && user.number[0] ? user.number[0] : 'N/A';
            const phone2 = Array.isArray(user.number) && user.number[1] ? user.number[1] : 'N/A';

            // Generate Google Maps link using stored coordinates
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
              longitude: user.longitude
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
        (user.location?.toLowerCase().includes(recherche.toLowerCase()) || '')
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

      <table className="users-table">
        <thead>
          <tr>
            <th>Nom et prénom</th>
            <th>Email</th>
            <th>Numéro de téléphone</th>
            <th>Numéro de téléphone 2</th>
            <th>Adresse</th>
            <th>Lien Google Maps</th>
          </tr>
        </thead>
        <tbody>
          {utilisateursFiltres.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.phone1}</td>
              <td>{user.phone2}</td>
              <td>{user.location}</td>
              <td>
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
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {utilisateursFiltres.length === 0 && (
        <div className="no-results">Aucun utilisateur trouvé</div>
      )}
    </div>
  );
};

export default UsersList;