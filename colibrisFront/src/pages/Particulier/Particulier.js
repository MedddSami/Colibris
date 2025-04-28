import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Calendar from "../../Components/Calendar/Calendar";
import BookingHistory from "../../Components/BookingHistory/BookingHistory";
import ConfirmationDialog from "../../Components/ConfirmationDialog/ConfirmationDialog";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "./Particulier.css";

function Particulier() {
  const navigate = useNavigate();
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [availableSpots, setAvailableSpots] = useState({});

  useEffect(() => {
    const fetchCollections = async () => {
      const token = localStorage.getItem("authToken");

      try {
        const response = await axios.get(
          "http://localhost:5001/admin/available-collections",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const spotsByDate = {};
        response.data.forEach((event) => {
          spotsByDate[event.date] = {
            maxCollection: event.maxCollection,
            id: event._id,
          };
        });
        setAvailableSpots(spotsByDate);
      } catch (error) {
        console.error("Erreur lors du chargement des collectes :", error);
        toast.error("Échec du chargement des dates disponibles");
      }
    };

    fetchCollections();
  }, []);

  const handleDateSelect = (date, collectionId) => {
    setSelectedBooking({ date, collectionId });
    setShowConfirmation(true);
  };

  const handleConfirmBooking = async () => {
    navigate("/payment", {
      state: {
        date: selectedBooking.date,
        collectionId: selectedBooking.collectionId,
      },
    });
  };

  const handleCancelBooking = () => {
    setShowConfirmation(false);
    setSelectedBooking(null);
  };

  return (
    <div>
      <div className="content-wrapper">
        <header className="page-header">
          <h1 className="page-title">Réservez votre collecte</h1>
          <p>Sélectionnez une date disponible pour votre collecte de déchets</p>
        </header>

        <div className="grid-container">
          <Calendar
            onDateSelect={handleDateSelect}
            availableSpots={availableSpots}
          />
          <BookingHistory />
        </div>
      </div>

      {showConfirmation && selectedBooking && (
        <ConfirmationDialog
          date={selectedBooking.date}
          collectionId={selectedBooking.collectionId}
          onConfirm={handleConfirmBooking}
          onCancel={handleCancelBooking}
        />
      )}
    </div>
  );
}

export default Particulier;
