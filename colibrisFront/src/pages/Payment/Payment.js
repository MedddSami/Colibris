import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Payment.css";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const { date, collectionId } = location.state || {};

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
          <h1>Confirmer les détails de la collecte</h1>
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
      </div>
    </div>
  );
}

export default Payment;
