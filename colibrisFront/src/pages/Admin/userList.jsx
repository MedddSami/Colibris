/*import React, { useState, useEffect } from "react";
import { Users, Edit, Trash2, ImageOff } from "lucide-react";
import "./userList.css";
const UsersList = () => {
  // État pour stocker la liste des utilisateurs
  const [utilisateurs, setUtilisateurs] = useState([
    {
      id: 1,
      nom: "Dupont",
      prenom: "Jean",
      telephone: "0612345678",
      adresse: "12 rue de la République, 75001 Paris",
    },
    {
      id: 2,
      nom: "Martin",
      prenom: "Sophie",
      telephone: "0687654321",
      adresse: "45 avenue des Champs, 69002 Lyon",
    },
    // Données de démonstration - à remplacer par des appels API
  ]);

  // États pour la recherche et le filtrage
  const [recherche, setRecherche] = useState("");

  // Filtrer les utilisateurs
  const utilisateursFiltres = utilisateurs.filter(
    (user) =>
      user.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      user.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
      user.telephone.includes(recherche) ||
      user.adresse.toLowerCase().includes(recherche.toLowerCase())
  );

  // Gestion de la suppression d'un utilisateur
  const supprimerUtilisateur = (id) => {
    setUtilisateurs(utilisateurs.filter((user) => user.id !== id));
  };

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
            <th>Nom</th>
            <th>Prénom</th>
            <th>Téléphone</th>
            <th>Adresse</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {utilisateursFiltres.map((user) => (
            <tr key={user.id}>
              <td>{user.nom}</td>
              <td>{user.prenom}</td>
              <td>{user.telephone}</td>
              <td>{user.adresse}</td>
              <td>
                <div className="action-buttons">
                  <button className="edit-btn">
                    <Edit size={18} />
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => supprimerUtilisateur(user.id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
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

export default UsersList;*/

import React, { useState, useEffect } from "react";
import { Users } from "lucide-react";
import "./userList.css";

const UsersList = () => {
  // Initialisation correcte en tableau vide
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {

        const token = localStorage.getItem("authToken"); // Or however you store the token

        if (!token) {
          console.error("No token found. Please log in again.");
          return;
        }

        const response = await fetch("http://localhost:5001/admin/all-users", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Send token in Authorization header
          },
        });

        const data = await response.json();

        console.log("Données récupérées :", data); // Debugging

        // Vérifier si 'data' est bien un tableau avant de le setter
        if (Array.isArray(data)) {
          setUtilisateurs(data);
        } else {
          console.error("La réponse de l'API n'est pas un tableau :", data);
          setUtilisateurs([]); // Évite une erreur si l'API renvoie autre chose
        }
      } catch (error) {
        console.error("Erreur lors du chargement des utilisateurs:", error);
      }
    };

    fetchUsers();
  }, []);

  // Vérifier que utilisateurs est bien un tableau avant d'appeler filter()
  const utilisateursFiltres = Array.isArray(utilisateurs)
    ? utilisateurs.filter(
      (user) =>
        user.name.toLowerCase().includes(recherche.toLowerCase()) ||
        user.email.toLowerCase().includes(recherche.toLowerCase()) ||
        user.number.includes(recherche) ||
        user.location.toLowerCase().includes(recherche.toLowerCase())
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
            <th>Nom</th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Adresse</th>
          </tr>
        </thead>
        <tbody>
          {utilisateursFiltres.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.number}</td>
              <td>{user.location}</td>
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


