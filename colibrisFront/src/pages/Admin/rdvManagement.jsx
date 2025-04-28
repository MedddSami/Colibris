/*import React, { useState } from "react";
import { Mail } from "lucide-react";
import "./rdvManagement.css";

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([
    { id: 1, date: "2024-02-01", limite: 5, reservations: 3 },
    { id: 2, date: "2024-02-02", limite: 5, reservations: 5 },
  ]);

  const [reservations, setReservations] = useState([
    {
      id: 1,
      dateCollecte: "2024-02-01",
      nomClient: "Jean Dupont",
      email: "jean@email.com",
      telephone: "0612345678",
      adresse: "123 rue Paris",
      statut: "confirmé",
    },
    {
      id: 2,
      dateCollecte: "2024-02-01",
      nomClient: "Tohfa",
      email: "Tohfa@email.com",
      telephone: "0612345678",
      adresse: "123 rue Paris",
      statut: "en_attente",
    },
  ]);

  const [selectedDate, setSelectedDate] = useState("");
  const [showDemandesSupp, setShowDemandesSupp] = useState(false);

  const ajouterCollecte = (date, limite) => {
    setCollectes([
      ...collectes,
      {
        id: collectes.length + 1,
        date,
        limite,
        reservations: 0,
      },
    ]);
  };

  const envoyerNotification = (email, type) => {
    // Simulation d'envoi d'email
    console.log(`Email ${type} envoyé à ${email}`);
  };

  const gererDemandeSuplementaire = (id, action) => {
    setReservations(
      reservations.map((res) =>
        res.id === id
          ? {
              ...res,
              statut:
                action === "accepter"
                  ? "confirmé"
                  : action === "reporter"
                  ? "reporté"
                  : "refusé",
            }
          : res
      )
    );
  };

  return (
    <div className="rdv-container">
      {/* Section Planification */ /*}
<div className="section">
  <h3>Planification des Collectes</h3>
  <div className="planning-form">
    <input
      type="date"
      className="date-input"
      onChange={(e) => setSelectedDate(e.target.value)}
    />
    <input
      type="number"
      placeholder="Nombre max de collectes"
      className="number-input"
    />
    <button className="add-btn">Ajouter une date</button>
  </div>
</div>

{/* Section Liste des Collectes */ /*}
<div className="section">
  <h3>Collectes Planifiées</h3>
  <table className="rdv-table">
    <thead>
      <tr>
        <th>Date</th>
        <th>Places Disponibles</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {collectes.map((collecte) => (
        <tr key={collecte.id}>
          <td>{new Date(collecte.date).toLocaleDateString()}</td>
          <td>{`${collecte.reservations}/${collecte.limite}`}</td>
          <td>
            <button
              className="notification-btn"
              onClick={() => {
                const clientsDuJour = reservations.filter(
                  (r) => r.dateCollecte === collecte.date
                );
                clientsDuJour.forEach((client) =>
                  envoyerNotification(client.email, "rappel")
                );
              }}
            >
              <Mail size={18} /> Notifier les clients
            </button>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>

{/* Section Demandes Supplémentaires */ /*}
<div className="section">
  <h3>Demandes Supplémentaires</h3>
  <table className="rdv-table">
    <thead>
      <tr>
        <th>Client</th>
        <th>Téléphone</th>
        <th>Date Souhaitée</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {reservations
        .filter((r) => r.statut === "en_attente")
        .map((reservation) => (
          <tr key={reservation.id}>
            <td>{reservation.nomClient}</td>
            <td>{reservation.telephone}</td>
            <td>
              {new Date(reservation.dateCollecte).toLocaleDateString()}
            </td>
            <td className="actions">
              <button
                className="accept-btn"
                onClick={() =>
                  gererDemandeSuplementaire(reservation.id, "accepter")
                }
              >
                Accepter
              </button>
              <button
                className="report-btn"
                onClick={() =>
                  gererDemandeSuplementaire(reservation.id, "reporter")
                }
              >
                Reporter
              </button>
              <button
                className="reject-btn"
                onClick={() => {
                  gererDemandeSuplementaire(reservation.id, "refuser");
                  envoyerNotification(reservation.email, "refus");
                }}
              >
                Refuser
              </button>
            </td>
          </tr>
        ))}
    </tbody>
  </table>
</div>
</div>
);
};

export default RdvManagement;*/

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./rdvManagement.css";

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [location, setLocation] = useState("");
  const [maxCollection, setMaxCollection] = useState("");

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchCollectes();
  }, []);

  const fetchCollectes = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/admin/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCollectes(response.data);
    } catch (error) {
      console.error("Error fetching collections:", error);
    }
  };

  const ajouterCollecte = async () => {
    if (!selectedDate || !selectedTime || !location) {
      alert("Veuillez remplir tous les champs");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5001/admin/set-collection-dates",
        {
          date: selectedDate,
          time: selectedTime,
          location: location,
          maxCollection: maxCollection,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setCollectes([...collectes, response.data]);
      setSelectedDate("");
      setSelectedTime("");
      setLocation("");
    } catch (error) {
      console.error("Error adding collection:", error);
    }
  };

  return (
    <div className="rdv-container">
      {/* Section Planification */}
      <div className="section">
        <h3>Planification des Collectes</h3>
        <div className="planning-form">
          <input
            type="date"
            className="date-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          <input
            type="time"
            className="time-input"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
          />
          <input
            type="text"
            placeholder="Lieu de collecte"
            className="location-input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <input
            type="text"
            placeholder="Max nombre de collections"
            className="location-input"
            value={maxCollection}
            onChange={(e) => setMaxCollection(e.target.value)}
          />
          <button className="add-btn" onClick={ajouterCollecte}>
            Ajouter une collecte
          </button>
        </div>
      </div>

      {/* Section Liste des Collectes */}
      <div className="section">
        <h3>Collectes Planifiées</h3>
        <table className="rdv-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Heure</th>
              <th>Lieu</th>
            </tr>
          </thead>
          <tbody>
            {collectes.map((collecte) => (
              <tr key={collecte._id}>
                <td>{collecte.date}</td>
                <td>{collecte.time}</td>
                <td>{collecte.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RdvManagement;
