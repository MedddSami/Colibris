import React, { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { ToastContainer, toast } from "react-toastify"; // Import Toastify
import "react-toastify/dist/ReactToastify.css"; // Import styles
import "./Particulier.css";

function Particulier() {
  const [events, setEvents] = useState([
    {
      id: "1",
      title: "Événement 1",
      start: "2024-12-16T08:00:00",
      end: "2024-12-16T10:00:00",
      description: "Événement initial",
    },
    {
      id: "2",
      title: "Événement 2",
      start: "2024-12-16T10:00:00",
      end: "2024-12-16T11:00:00",
      description: "Événement initial",
    },
    {
      id: "3",
      title: "Événement 3",
      start: "2024-12-16T12:00:00",
      end: "2024-12-16T13:00:00",
      description: "Événement initial",
    },
    {
      id: "4",
      title: "Événement 4",
      start: "2024-12-16T13:00:00",
      end: "2024-12-16T14:00:00",
      description: "Événement initial",
    },
  ]);
  const [bookingEvent, setBookingEvent] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Fonction pour ajouter un nouvel événement (réserver un événement)
  const handleEventBooking = (info) => {
    const event = events.find((e) => e.id === info.event.id);
    setBookingEvent(event);
  };

  // Fonction pour confirmer la réservation (ouvre la deuxième fenêtre modale)
  const confirmBooking = () => {
    setShowConfirmation(true);
  };

  // Fonction pour confirmer la réservation
  const handleConfirmBooking = () => {
    if (bookingEvent) {
      toast.success(
        `Réservation ajoutée pour : ${bookingEvent.title} le ${new Date(
          bookingEvent.start
        ).toLocaleString()}`
      );
      setShowConfirmation(false);
      setBookingEvent(null);
    }
  };

  const handleDenyBooking = () => {
    setShowConfirmation(false);
    setBookingEvent(null);
  };

  const closeModal = () => {
    setBookingEvent(null);
  };

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        eventClick={handleEventBooking}
        selectable={true}
        selectMirror={true}
        locale="fr"
      />

      {bookingEvent && !showConfirmation && (
        <div className="booking-modal">
          <div className="modal-content">
            <h4>Réserver un événement</h4>
            <p>
              <strong>Titre :</strong> {bookingEvent.title}
            </p>
            <p>
              <strong>Description :</strong> {bookingEvent.description}
            </p>
            <p>
              <strong>Début :</strong>{" "}
              {new Date(bookingEvent.start).toLocaleString()}
            </p>
            <p>
              <strong>Fin :</strong>{" "}
              {new Date(bookingEvent.end).toLocaleString()}
            </p>
            <button className="confirm-button" onClick={confirmBooking}>
              Réserver
            </button>
            <button className="close-button" onClick={closeModal}>
              Fermer
            </button>
          </div>
        </div>
      )}

      {showConfirmation && (
        <div className="confirmation-modal">
          <div className="modal-content">
            <h4>Confirmer la réservation</h4>
            <p>
              Êtes-vous sûr de vouloir réserver{" "}
              <strong>{bookingEvent.title}</strong> le{" "}
              {new Date(bookingEvent.start).toLocaleString()} ?
            </p>
            <button className="confirm-button" onClick={handleConfirmBooking}>
              Oui, confirmer
            </button>
            <button className="deny-button" onClick={handleDenyBooking}>
              Non, annuler
            </button>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}

export default Particulier;
