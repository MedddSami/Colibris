/*import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Payment.css";
import axios from "axios";

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { date, collectionId } = location.state || {};
  const [showModal, setShowModal] = React.useState(false);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("authToken");
      const userId = localStorage.getItem("userId");

      await axios.post(
        "http://localhost:5001/book-collection",
        {
          collectionId,
          userId,
          date: date.toISOString(),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(
        "Réservation confirmée ! Veuillez payer en espèces à la livraison."
      );
      navigate("/");
    } catch (error) {
      console.error("Échec de la réservation:", error);
      alert("Échec de la réservation. Veuillez réessayer.");
    }
  };

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <div className="payment-container">
      <div className="payment-wrapper">
        <div className="payment-header">
          <button type="button" onClick={() => navigate(-1)}>
            ←
          </button>
          <h1 onClick={() => setShowModal(true)}>
            Confirmer les détails de la collecte
          </h1>
          <p>
            ID de collecte : <code>{collectionId}</code>
          </p>
          <p>Date prévue : {formatDate(date)}</p>
        </div>

        <form onSubmit={handleConfirmBooking} className="payment-form">
          <div className="cash-message">
            <p>Vous paierez en espèces lorsque l'équipe de collecte arrivera</p>
          </div>

          <button type="submit" className="submit-button">
            Confirmer la collecte
          </button>
        </form>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <p>
                Vous paierez en espèces lorsque l'équipe de collecte arrivera
              </p>
              <button onClick={() => setShowModal(false)}>Fermer</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Payment;*/

import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate
import "./Payment.css";

function Payment() {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate(); // Initialize useNavigate

  // Dummy values
  const collectionId = "123456";
  const date = new Date();

  const formatDate = (date) => {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    setShowModal(true); // Optionally show modal here too
  };

  return (
    <div className="payment-container">
      <div className="payment-wrapper">
        <div className="payment-header">
          <button type="button" onClick={() => console.log("Back clicked")}>
            ←
          </button>
          <h1 onClick={() => setShowModal(true)}>
            Confirmer les détails de la collecte
          </h1>
          <p>
            ID de collecte : <code>{collectionId}</code>
          </p>
          <p>Date prévue : {formatDate(date)}</p>
        </div>

        <form onSubmit={handleConfirmBooking} className="payment-form">
          <div className="cash-message">
            <p>Vous paierez en espèces lorsque l'équipe de collecte arrivera</p>
          </div>

          <button type="submit" className="submit-button">
            Confirmer la collecte
          </button>
        </form>

        {showModal && (
          <div className="modal-overlay">
            <div className="modal">
              <p>
                Vous paierez en espèces lorsque l'équipe de collecte arrivera
              </p>
              <button onClick={() => navigate("/particulier")}>Fermer</button>{" "}
              {/* Navigate to /collections */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Payment;
