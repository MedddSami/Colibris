import React, { useState, useEffect } from "react";
import { Users } from "lucide-react";
import "./userList.css";

// Function to split phone numbers from the number array
const splitPhoneNumber = (numberArray) => {
  return {
    phone1: Array.isArray(numberArray) && numberArray[0] ? numberArray[0] : 'N/A',
    phone2: Array.isArray(numberArray) && numberArray[1] ? numberArray[1] : 'N/A',
  };
};

// Function to detect if an address contains Arabic characters
const isArabicAddress = (address) => {
  const arabicRegex = /[\u0600-\u06FF]/; // Unicode range for Arabic script
  return arabicRegex.test(address);
};

const UsersList = () => {
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [geocodeCache, setGeocodeCache] = useState(new Map());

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
          const usersWithLinks = await Promise.all(
            data.map(async (user) => {
              const address = user.location || 'N/A';
              let googleMapsUrl = 'Inconnu';
              let formattedAddress = address;

              if (address !== 'N/A') {
                if (geocodeCache.has(address)) {
                  ({ googleMapsUrl, formattedAddress } = geocodeCache.get(address));
                } else {
                  try {
                    // Step 1: Geocode the address to get coordinates
                    const encodedAddress = encodeURIComponent(address);
                    const geocodeResponse = await fetch(
                      `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&addressdetails=1`,
                      {
                        headers: {
                          "User-Agent": "YourAppName/1.0 (your.email@example.com)",
                        },
                      }
                    );
                    const geoData = await geocodeResponse.json();

                    if (geoData.length > 0) {
                      const { lat, lon } = geoData[0];
                      googleMapsUrl = `https://www.google.com/maps?q=${lat},${lon}`;

                      // Step 2: For Arabic addresses, reverse geocode to get French-formatted address
                      if (isArabicAddress(address)) {
                        const reverseResponse = await fetch(
                          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1&accept-language=fr`,
                          {
                            headers: {
                              "User-Agent": "YourAppName/1.0 (your.email@example.com)",
                            },
                          }
                        );
                        const reverseData = await reverseResponse.json();
                        formattedAddress = reverseData.display_name || address;
                      } else {
                        // For non-Arabic addresses, use the original or geocoded address
                        formattedAddress = geoData[0].display_name || address;
                      }

                      setGeocodeCache((prev) =>
                        new Map(prev).set(address, { googleMapsUrl, formattedAddress })
                      );
                    } else {
                      console.warn(`No geocoding results for address: ${address}`);
                    }
                  } catch (error) {
                    console.error(`Error geocoding address ${address}:`, error);
                  }
                }
              }

              // Split phone numbers
              const { phone1, phone2 } = splitPhoneNumber(user.number);

              return { ...user, googleMapsUrl, phone1, phone2, location: formattedAddress };
            })
          );
          setUtilisateurs(usersWithLinks);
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
              <td>{user.name || 'N/A'}</td>
              <td>{user.email || 'N/A'}</td>
              <td>{user.phone1}</td>
              <td>{user.phone2}</td>
              <td>{user.location || 'N/A'}</td>
              <td>
                {user.googleMapsUrl === 'Inconnu' ? (
                  'Inconnu'
                ) : (
                  <a href={user.googleMapsUrl} target="_blank" rel="noopener noreferrer">
                    Voir sur Google Maps
                  </a>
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