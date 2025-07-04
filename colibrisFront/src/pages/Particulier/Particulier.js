/*import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Particulier.css";
import axios from "axios";

function Particulier() {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [availableCollectes, setAvailableCollectes] = useState([]);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [newReportDate, setNewReportDate] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    // Check authentication status
    setIsAuthenticated(!!token);

    if (token) {
      fetchCollections();
      fetchReservations();
    }
  }, [token]);

  const fetchCollections = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const collections = response.data;
      setAvailableCollectes(collections);

      const formattedEvents = collections.map((event) => {
        const parsedDate = moment(event.date, "DD/MM/YYYY").set({
          hour: parseInt(event.time.split(":")[0]),
          minute: parseInt(event.time.split(":")[1]),
        });

        return {
          id: event._id,
          title: `Collecte à ${event.time}`,
          start: parsedDate.toISOString(),
          end: parsedDate.toISOString(),
          description: `Collecte à ${event.location}`,
          booked: false,
          bookingsCount: event.maxCollection - event.maxCollection,
          maxCapacity: event.maxCollection,
          backgroundColor: "",
          location: event.location,
          originalDate: event.date,
          originalTime: event.time,
        };
      });

      setEvents(formattedEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      toast.error("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const history = response.data;
      const formattedReservations = history.map((entry) => ({
        id: entry._id,
        reservationId: entry.reservation?._id,
        title: entry.reservation.collection?.title || "N/A",
        date: entry.reservation.collection?.date
          ? moment(entry.reservation.collection.date).format("DD/MM/YYYY")
          : "N/A",
        time: entry.reservation.collection?.time || "N/A",
        location: entry.reservation.collection?.location || "N/A",
        status: entry.reservation.status || "pending",
        isPaid: entry.reservation.isPaid || false,
        suggestedCollection: entry.reservation.suggestedCollection
          ? {
              id: entry.reservation.suggestedCollection._id,
              title: entry.reservation.suggestedCollection.title,
              date: moment(entry.reservation.suggestedCollection.date).format(
                "DD/MM/YYYY"
              ),
              time: entry.reservation.suggestedCollection.time,
              location: entry.reservation.suggestedCollection.location,
            }
          : null,
      }));

      setReservations(formattedReservations);

      setEvents((prevEvents) =>
        prevEvents.map((ev) => ({
          ...ev,
          booked: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          ),
          backgroundColor: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          )
            ? "gray"
            : "",
        }))
      );
    } catch (error) {
      console.error("Error fetching reservations:", error);
      toast.error("Erreur lors du chargement des réservations");
    }
  };

  const handleDateClick = (arg) => {
    const clickedDate = arg.date;
    setSelectedDate(clickedDate);

    const collectesForDate = availableCollectes.filter((collecte) => {
      const collecteDate = moment(collecte.date, "DD/MM/YYYY");
      return collecteDate.isSame(clickedDate, "day");
    });

    if (collectesForDate.length === 0) {
      toast.info("Aucune collecte disponible pour cette date");
      return;
    }

    const userBooked = reservations.some(
      (res) =>
        moment(res.date, "DD/MM/YYYY").isSame(clickedDate, "day") &&
        res.status === "confirmed"
    );
    if (userBooked) {
      toast.info("Vous avez déjà réservé une collecte pour cette date");
      return;
    }

    const fullCollecte = collectesForDate.find((c) => c.maxCollection <= 0);
    if (fullCollecte) {
      setSelectedCollecte(fullCollecte);
      setShowFullModal(true);
    } else {
      setSelectedCollecte(collectesForDate[0]);
      setShowBookingModal(true);
    }
  };

  const handleBookClick = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setAvailableCollectes((prev) =>
        prev.map((c) =>
          c._id === selectedCollecte._id
            ? { ...c, maxCollection: c.maxCollection - 1 }
            : c
        )
      );

      setShowBookingModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
    } catch (error) {
      console.error("Error booking collection:", error);
      toast.error(error.response?.data?.msg || "Erreur lors de la réservation");
    }
  };

  const handleRequestBooking = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      setShowFullModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      await fetchReservations();
    } catch (error) {
      console.error("Error requesting booking:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la demande de réservation"
      );
    }
  };

  const handleCancelClick = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/cancel-reservation/${reservationId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Réservation annulée avec succès !");
      await fetchReservations();
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      toast.error(
        error.response?.data?.msg ||
          "Erreur lors de l'annulation de la réservation"
      );
    }
  };

  const handleReportClick = (reservation) => {
    if (!["pending", "confirmed"].includes(reservation.status)) {
      toast.info(
        "Seules les réservations en attente ou confirmées peuvent être reportées"
      );
      return;
    }
    setSelectedReservation(reservation);
    setNewReportDate("");
    setShowReportModal(true);
  };

  const handleReportSubmit = async () => {
    if (!newReportDate || !selectedReservation) return;

    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(
          moment(newReportDate, "YYYY-MM-DD"),
          "day"
        )
      );

      if (!matchingCollection) {
        toast.error("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      await axios.post(
        `http://localhost:5001/report-reservation/${selectedReservation.reservationId}/${matchingCollection._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Nouvelle date suggérée avec succès");
      await fetchReservations();
      setShowReportModal(false);
      setSelectedReservation(null);
      setNewReportDate("");
    } catch (error) {
      console.error("Error reporting reservation:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la suggestion de date"
      );
    }
  };

  const handleRespondToSuggestion = async (decision) => {
    if (!selectedReservation) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/respond-to-suggested-collection/${selectedReservation.reservationId}`,
        { decision },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setShowRescheduleModal(false);
      setSelectedReservation(null);
    } catch (error) {
      console.error("Error responding to suggestion:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la réponse à la suggestion"
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="auth-prompt-container">
        <div className="floating-shape"></div>
        <div className="floating-shape"></div>
        <div className="floating-shape"></div>
        <div className="floating-shape"></div>

        <div className="auth-card">
          <div className="auth-icon"></div>

          <h1 className="auth-prompt-title">Espace Réservation</h1>
          <p className="auth-prompt-subtitle">
            Accédez à votre compte pour gérer vos réservations et planifier vos
            rendez-vous
          </p>

          <div className="auth-buttons-container">
            <button
              className="auth-button login-button"
              onClick={() => navigate("/login")}
            >
              Se connecter
            </button>

            <div className="auth-divider">
              <span>ou</span>
            </div>

            <button
              className="auth-button signup-button"
              onClick={() => navigate("/signup")}
            >
              Créer un compte
            </button>
          </div>

          <div className="auth-footer">
            <p>
              En continuant, vous acceptez nos{" "}
              <a href="/terms">conditions d'utilisation</a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-container">
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          locale="fr"
          displayEventTime={false}
          height={450}
          fixedWeekCount={false}
          dateClick={handleDateClick}
          selectable={true}
        />
        <ToastContainer />
      </div>

      <div className="reservations-container">
        <h3>Vos réservations</h3>
        <h4>Gérez vos réservations de collecte existantes</h4>
        {reservations.length === 0 ? (
          <p>Aucune réservation trouvée.</p>
        ) : (
          reservations.map((reservation) => (
            <div key={reservation.id} className="reservation-item">
              <div>
                <strong>{reservation.title}</strong>
                <p>
                  {reservation.date} <br />
                  {reservation.time}
                </p>
                <p>Lieu: {reservation.location}</p>
                <div className="reservation-status">
                  Statut:{" "}
                  <span className={reservation.status}>
                    {reservation.status === "confirmed"
                      ? "Confirmé"
                      : reservation.status === "pending"
                      ? "En attente"
                      : reservation.status === "cancelled"
                      ? "Annulé"
                      : reservation.status === "reported"
                      ? "Reporté"
                      : "Inconnu"}
                  </span>
                </div>
                <div className="payment-status">
                  Paiement:{" "}
                  <span className={reservation.isPaid ? "paid" : "unpaid"}>
                    {reservation.isPaid ? "Payé ✓" : "Non payé ✗"}
                  </span>
                </div>
                {reservation.status === "reported" &&
                  reservation.suggestedCollection && (
                    <div className="suggested-collection">
                      <p>
                        <strong>Nouvelle collecte suggérée :</strong>
                      </p>
                      <p>Titre: {reservation.suggestedCollection.title}</p>
                      <p>Date: {reservation.suggestedCollection.date}</p>
                      <p>Heure: {reservation.suggestedCollection.time}</p>
                      <p>Lieu: {reservation.suggestedCollection.location}</p>
                    </div>
                  )}
              </div>
              <div className="reservation-actions">
                {["pending", "confirmed"].includes(reservation.status) && (
                  <>
                    <button
                      className="cancel-button"
                      onClick={() =>
                        handleCancelClick(reservation.reservationId)
                      }
                    >
                      Annuler
                    </button>
                    <button
                      className="reschedule-button"
                      onClick={() => handleReportClick(reservation)}
                    >
                      Reporter
                    </button>
                  </>
                )}
                {reservation.status === "reported" && (
                  <>
                    <button
                      className="confirm-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("accept");
                      }}
                    >
                      Accepter
                    </button>
                    <button
                      className="cancel-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("refuse");
                      }}
                    >
                      Refuser
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showBookingModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Confirmer la réservation</h3>
            <p>
              Vous êtes sur le point de réserver une collecte pour le{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>
              <br />
              Lieu: <strong>{selectedCollecte.location}</strong>
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowBookingModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleBookClick}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Collecte complète</h3>
            <p>
              La collecte du{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>{" "}
              a atteint sa capacité maximale.
            </p>
            <p>
              Vous pouvez envoyer une demande à l'administrateur qui pourra
              l'accepter ou la refuser.
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowFullModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Fermer
              </button>
              <button className="confirm-button" onClick={handleRequestBooking}>
                Envoyer une demande
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && selectedReservation && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Suggérer une nouvelle date</h3>
            <p>
              Réservation actuelle: <strong>{selectedReservation.title}</strong>{" "}
              le {selectedReservation.date} à {selectedReservation.time}
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Nouvelle date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={newReportDate}
                  onChange={(e) => setNewReportDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedReservation(null);
                  setNewReportDate("");
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleReportSubmit}>
                Suggérer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Particulier;
import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Particulier.css";
import axios from "axios";

function Particulier() {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [availableCollectes, setAvailableCollectes] = useState([]);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [newReportDate, setNewReportDate] = useState("");

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchCollections();
    fetchReservations();
  }, []);

  const fetchCollections = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const collections = response.data;
      setAvailableCollectes(collections);

      const formattedEvents = collections.map((event) => {
        const parsedDate = moment(event.date, "DD/MM/YYYY").set({
          hour: parseInt(event.time.split(":")[0]),
          minute: parseInt(event.time.split(":")[1]),
        });

        return {
          id: event._id,
          title: `Collecte à ${event.time}`,
          start: parsedDate.toISOString(),
          end: parsedDate.toISOString(),
          description: `Collecte à ${event.location}`,
          booked: false,
          bookingsCount: event.maxCollection - event.maxCollection,
          maxCapacity: event.maxCollection,
          backgroundColor: "",
          location: event.location,
          originalDate: event.date,
          originalTime: event.time,
        };
      });

      setEvents(formattedEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      toast.error("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const history = response.data;
      const formattedReservations = history.map((entry) => ({
        id: entry._id,
        reservationId: entry.reservation?._id,
        title: entry.reservation.collection?.title || "N/A",
        date: entry.reservation.collection?.date
          ? moment(entry.reservation.collection.date).format("DD/MM/YYYY")
          : "N/A",
        time: entry.reservation.collection?.time || "N/A",
        location: entry.reservation.collection?.location || "N/A",
        status: entry.reservation.status || "pending",
        isPaid: entry.reservation.isPaid || false,
        suggestedCollection: entry.reservation.suggestedCollection
          ? {
              id: entry.reservation.suggestedCollection._id,
              title: entry.reservation.suggestedCollection.title,
              date: moment(entry.reservation.suggestedCollection.date).format(
                "DD/MM/YYYY"
              ),
              time: entry.reservation.suggestedCollection.time,
              location: entry.reservation.suggestedCollection.location,
            }
          : null,
      }));

      setReservations(formattedReservations);

      setEvents((prevEvents) =>
        prevEvents.map((ev) => ({
          ...ev,
          booked: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          ),
          backgroundColor: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          )
            ? "gray"
            : "",
        }))
      );
    } catch (error) {
      console.error("Error fetching reservations:", error);
      toast.error("Erreur lors du chargement des réservations");
    }
  };

  const handleDateClick = (arg) => {
    const clickedDate = arg.date;
    setSelectedDate(clickedDate);

    const collectesForDate = availableCollectes.filter((collecte) => {
      const collecteDate = moment(collecte.date, "DD/MM/YYYY");
      return collecteDate.isSame(clickedDate, "day");
    });

    if (collectesForDate.length === 0) {
      toast.info("Aucune collecte disponible pour cette date");
      return;
    }

    const userBooked = reservations.some(
      (res) =>
        moment(res.date, "DD/MM/YYYY").isSame(clickedDate, "day") &&
        res.status === "confirmed"
    );
    if (userBooked) {
      toast.info("Vous avez déjà réservé une collecte pour cette date");
      return;
    }

    const fullCollecte = collectesForDate.find((c) => c.maxCollection <= 0);
    if (fullCollecte) {
      setSelectedCollecte(fullCollecte);
      setShowFullModal(true);
    } else {
      setSelectedCollecte(collectesForDate[0]);
      setShowBookingModal(true);
    }
  };

  const handleBookClick = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setAvailableCollectes((prev) =>
        prev.map((c) =>
          c._id === selectedCollecte._id
            ? { ...c, maxCollection: c.maxCollection - 1 }
            : c
        )
      );

      setShowBookingModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
    } catch (error) {
      console.error("Error booking collection:", error);
      toast.error(error.response?.data?.msg || "Erreur lors de la réservation");
    }
  };

  const handleRequestBooking = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      setShowFullModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      await fetchReservations();
    } catch (error) {
      console.error("Error requesting booking:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la demande de réservation"
      );
    }
  };

  const handleCancelClick = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/cancel-reservation/${reservationId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Réservation annulée avec succès !");
      await fetchReservations();
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      toast.error(
        error.response?.data?.msg ||
          "Erreur lors de l'annulation de la réservation"
      );
    }
  };

  const handleReportClick = (reservation) => {
    if (!["pending", "confirmed"].includes(reservation.status)) {
      toast.info(
        "Seules les réservations en attente ou confirmées peuvent être reportées"
      );
      return;
    }
    setSelectedReservation(reservation);
    setNewReportDate("");
    setShowReportModal(true);
  };

  const handleReportSubmit = async () => {
    if (!newReportDate || !selectedReservation) return;

    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(
          moment(newReportDate, "YYYY-MM-DD"),
          "day"
        )
      );

      if (!matchingCollection) {
        toast.error("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      await axios.post(
        `http://localhost:5001/report-reservation/${selectedReservation.reservationId}/${matchingCollection._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Nouvelle date suggérée avec succès");
      await fetchReservations();
      setShowReportModal(false);
      setSelectedReservation(null);
      setNewReportDate("");
    } catch (error) {
      console.error("Error reporting reservation:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la suggestion de date"
      );
    }
  };

  const handleRespondToSuggestion = async (decision) => {
    if (!selectedReservation) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/respond-to-suggested-collection/${selectedReservation.reservationId}`,
        { decision },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setShowRescheduleModal(false);
      setSelectedReservation(null);
    } catch (error) {
      console.error("Error responding to suggestion:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la réponse à la suggestion"
      );
    }
  };

  return (
    <div className="main-container">
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          locale="fr"
          displayEventTime={false}
          height={450}
          fixedWeekCount={false}
          dateClick={handleDateClick}
          selectable={true}
        />
        <ToastContainer />
      </div>

      <div className="reservations-container">
        <h3>Vos réservations</h3>
        <h4>Gérez vos réservations de collecte existantes</h4>
        {reservations.length === 0 ? (
          <p>Aucune réservation trouvée.</p>
        ) : (
          reservations.map((reservation) => (
            <div key={reservation.id} className="reservation-item">
              <div>
                <strong>{reservation.title}</strong>
                <p>
                  {reservation.date} <br />
                  {reservation.time}
                </p>
                <p>Lieu: {reservation.location}</p>
                <div className="reservation-status">
                  Statut:{" "}
                  <span className={reservation.status}>
                    {reservation.status === "confirmed"
                      ? "Confirmé"
                      : reservation.status === "pending"
                      ? "En attente"
                      : reservation.status === "cancelled"
                      ? "Annulé"
                      : reservation.status === "reported"
                      ? "Reporté"
                      : "Inconnu"}
                  </span>
                </div>
                <div className="payment-status">
                  Paiement:{" "}
                  <span className={reservation.isPaid ? "paid" : "unpaid"}>
                    {reservation.isPaid ? "Payé ✓" : "Non payé ✗"}
                  </span>
                </div>
                {reservation.status === "reported" &&
                  reservation.suggestedCollection && (
                    <div className="suggested-collection">
                      <p>
                        <strong>Nouvelle collecte suggérée :</strong>
                      </p>
                      <p>Titre: {reservation.suggestedCollection.title}</p>
                      <p>Date: {reservation.suggestedCollection.date}</p>
                      <p>Heure: {reservation.suggestedCollection.time}</p>
                      <p>Lieu: {reservation.suggestedCollection.location}</p>
                    </div>
                  )}
              </div>
              <div className="reservation-actions">
                {["pending", "confirmed"].includes(reservation.status) && (
                  <>
                    <button
                      className="cancel-button"
                      onClick={() =>
                        handleCancelClick(reservation.reservationId)
                      }
                    >
                      Annuler
                    </button>
                    <button
                      className="reschedule-button"
                      onClick={() => handleReportClick(reservation)}
                    >
                      Reporter
                    </button>
                  </>
                )}
                {reservation.status === "reported" && (
                  <>
                    <button
                      className="confirm-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("accept");
                      }}
                    >
                      Accepter
                    </button>
                    <button
                      className="cancel-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("refuse");
                      }}
                    >
                      Refuser
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showBookingModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Confirmer la réservation</h3>
            <p>
              Vous êtes sur le point de réserver une collecte pour le{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>
              <br />
              Lieu: <strong>{selectedCollecte.location}</strong>
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowBookingModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleBookClick}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Collecte complète</h3>
            <p>
              La collecte du{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>{" "}
              a atteint sa capacité maximale.
            </p>
            <p>
              Vous pouvez envoyer une demande à l'administrateur qui pourra
              l'accepter ou la refuser.
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowFullModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Fermer
              </button>
              <button className="confirm-button" onClick={handleRequestBooking}>
                Envoyer une demande
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && selectedReservation && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Suggérer une nouvelle date</h3>
            <p>
              Réservation actuelle: <strong>{selectedReservation.title}</strong>{" "}
              le {selectedReservation.date} à {selectedReservation.time}
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Nouvelle date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={newReportDate}
                  onChange={(e) => setNewReportDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedReservation(null);
                  setNewReportDate("");
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleReportSubmit}>
                Suggérer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Particulier;*/

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Particulier.css";
import axios from "axios";

function Particulier() {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [availableCollectes, setAvailableCollectes] = useState([]);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [newReportDate, setNewReportDate] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    // Check authentication status
    setIsAuthenticated(!!token);

    if (token) {
      fetchCollections();
      fetchReservations();
    }
  }, [token]);

  const fetchCollections = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const collections = response.data;
      setAvailableCollectes(collections);

      const formattedEvents = collections
        .map((event) => {
          // Validate date format
          const isValidDate = moment(event.date, "DD/MM/YYYY", true).isValid();
          if (!isValidDate) {
            console.warn(
              `Invalid date format for collection ${event._id}: ${event.date}`
            );
            return null;
          }

          const parsedDate = moment(event.date, "DD/MM/YYYY").set({
            hour: parseInt(event.time.split(":")[0]),
            minute: parseInt(event.time.split(":")[1]),
          });

          return {
            id: event._id,
            title: `Collecte à ${event.time}`,
            start: parsedDate.toISOString(),
            end: parsedDate.toISOString(),
            description: `Collecte à ${event.location}`,
            booked: false,
            bookingsCount: event.booked || 0, // Use booked field if available, else 0
            maxCapacity: event.maxCollection,
            backgroundColor: "",
            location: event.location,
            originalDate: event.date,
            originalTime: event.time,
          };
        })
        .filter((event) => event !== null); // Remove invalid collections

      setEvents(formattedEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      toast.error("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const history = response.data;
      const formattedReservations = history.map((entry) => ({
        id: entry._id,
        reservationId: entry.reservation?._id,
        title: entry.reservation.collection?.title || "N/A",
        date: entry.reservation.collection?.date
          ? moment(entry.reservation.collection.date).format("DD/MM/YYYY")
          : "N/A",
        time: entry.reservation.collection?.time || "N/A",
        location: entry.reservation.collection?.location || "N/A",
        status: entry.reservation.status || "pending",
        isPaid: entry.reservation.isPaid || false,
        suggestedCollection: entry.reservation.suggestedCollection
          ? {
              id: entry.reservation.suggestedCollection._id,
              title: entry.reservation.suggestedCollection.title,
              date: moment(entry.reservation.suggestedCollection.date).format(
                "DD/MM/YYYY"
              ),
              time: entry.reservation.suggestedCollection.time,
              location: entry.reservation.suggestedCollection.location,
            }
          : null,
      }));

      setReservations(formattedReservations);

      setEvents((prevEvents) =>
        prevEvents.map((ev) => ({
          ...ev,
          booked: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          ),
          backgroundColor: history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          )
            ? "gray"
            : "",
        }))
      );
    } catch (error) {
      console.error("Error fetching reservations:", error);
      toast.error("Erreur lors du chargement des réservations");
    }
  };

  const handleDateClick = (arg) => {
    const clickedDate = arg.date;
    setSelectedDate(clickedDate);

    const collectesForDate = availableCollectes.filter((collecte) => {
      const collecteDate = moment(collecte.date, "DD/MM/YYYY");
      return collecteDate.isSame(clickedDate, "day");
    });

    if (collectesForDate.length === 0) {
      toast.info("Aucune collecte disponible pour cette date");
      return;
    }

    const userBooked = reservations.some(
      (res) =>
        moment(res.date, "DD/MM/YYYY").isSame(clickedDate, "day") &&
        res.status === "confirmed"
    );
    if (userBooked) {
      toast.info("Vous avez déjà réservé une collecte pour cette date");
      return;
    }

    const fullCollecte = collectesForDate.find((c) => c.maxCollection <= 0);
    if (fullCollecte) {
      setSelectedCollecte(fullCollecte);
      setShowFullModal(true);
    } else {
      setSelectedCollecte(collectesForDate[0]);
      setShowBookingModal(true);
    }
  };

  const handleBookClick = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setAvailableCollectes((prev) =>
        prev.map((c) =>
          c._id === selectedCollecte._id
            ? { ...c, maxCollection: c.maxCollection - 1 }
            : c
        )
      );

      setShowBookingModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
    } catch (error) {
      console.error("Error booking collection:", error);
      toast.error(error.response?.data?.msg || "Erreur lors de la réservation");
    }
  };

  const handleRequestBooking = async () => {
    if (!selectedCollecte || !selectedDate) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      setShowFullModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      await fetchReservations();
    } catch (error) {
      console.error("Error requesting booking:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la demande de réservation"
      );
    }
  };

  const handleCancelClick = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/cancel-reservation/${reservationId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Réservation annulée avec succès !");
      await fetchReservations();
    } catch (error) {
      console.error("Error cancelling reservation:", error);
      toast.error(
        error.response?.data?.msg ||
          "Erreur lors de l'annulation de la réservation"
      );
    }
  };

  const handleReportClick = (reservation) => {
    if (!["pending", "confirmed"].includes(reservation.status)) {
      toast.info(
        "Seules les réservations en attente ou confirmées peuvent être reportées"
      );
      return;
    }
    setSelectedReservation(reservation);
    setNewReportDate("");
    setShowReportModal(true);
  };

  const handleReportSubmit = async () => {
    if (!newReportDate || !selectedReservation) return;

    try {
      const response = await axios.get(
        "http://localhost:5001/available-collections",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(
          moment(newReportDate, "YYYY-MM-DD"),
          "day"
        )
      );

      if (!matchingCollection) {
        toast.error("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      await axios.post(
        `http://localhost:5001/report-reservation/${selectedReservation.reservationId}/${matchingCollection._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Nouvelle date suggérée avec succès");
      await fetchReservations();
      setShowReportModal(false);
      setSelectedReservation(null);
      setNewReportDate("");
    } catch (error) {
      console.error("Error reporting reservation:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la suggestion de date"
      );
    }
  };

  const handleRespondToSuggestion = async (decision) => {
    if (!selectedReservation) return;

    try {
      const response = await axios.post(
        `http://localhost:5001/respond-to-suggested-collection/${selectedReservation.reservationId}`,
        { decision },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      await fetchReservations();
      setShowRescheduleModal(false);
      setSelectedReservation(null);
    } catch (error) {
      console.error("Error responding to suggestion:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la réponse à la suggestion"
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="auth-prompt-container">
        <p className="auth-prompt-text-title">Connectez-vous pour réserver</p>
        <button
          className="auth-button login-button"
          onClick={() => navigate("/login")}
        >
          Se connecter
        </button>
        <p className="auth-prompt-text">
          Vous n'avez pas un compte ?{" "}
          <button
            className="auth-button signup-button"
            onClick={() => navigate("/signup")}
          >
            Inscrivez-vous
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="main-container">
      <div className="calendar-container">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          locale="fr"
          displayEventTime={false}
          height={450}
          fixedWeekCount={false}
          dateClick={handleDateClick}
          selectable={true}
        />
        <ToastContainer />
      </div>

      <div className="reservations-container">
        <h3>Vos réservations</h3>
        <h4>Gérez vos réservations de collecte existantes</h4>
        {reservations.length === 0 ? (
          <p>Aucune réservation trouvée.</p>
        ) : (
          reservations.map((reservation) => (
            <div key={reservation.id} className="reservation-item">
              <div>
                <strong>{reservation.title}</strong>
                <p>
                  {reservation.date} <br />
                  {reservation.time}
                </p>
                <p>Lieu: {reservation.location}</p>
                <div className="reservation-status">
                  Statut:{" "}
                  <span className={reservation.status}>
                    {reservation.status === "confirmed"
                      ? "Confirmé"
                      : reservation.status === "pending"
                      ? "En attente"
                      : reservation.status === "cancelled"
                      ? "Annulé"
                      : reservation.status === "reported"
                      ? "Reporté"
                      : "Inconnu"}
                  </span>
                </div>
                <div className="payment-status">
                  Paiement:{" "}
                  <span className={reservation.isPaid ? "paid" : "unpaid"}>
                    {reservation.isPaid ? "Payé ✓" : "Non payé ✗"}
                  </span>
                </div>
                {reservation.status === "reported" &&
                  reservation.suggestedCollection && (
                    <div className="suggested-collection">
                      <p>
                        <strong>Nouvelle collecte suggérée :</strong>
                      </p>
                      <p>Titre: {reservation.suggestedCollection.title}</p>
                      <p>Date: {reservation.suggestedCollection.date}</p>
                      <p>Heure: {reservation.suggestedCollection.time}</p>
                      <p>Lieu: {reservation.suggestedCollection.location}</p>
                    </div>
                  )}
              </div>
              <div className="reservation-actions">
                {["pending", "confirmed"].includes(reservation.status) && (
                  <>
                    <button
                      className="cancel-button"
                      onClick={() =>
                        handleCancelClick(reservation.reservationId)
                      }
                    >
                      Annuler
                    </button>
                    <button
                      className="reschedule-button"
                      onClick={() => handleReportClick(reservation)}
                    >
                      Reporter
                    </button>
                  </>
                )}
                {reservation.status === "reported" && (
                  <>
                    <button
                      className="confirm-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("accept");
                      }}
                    >
                      Accepter
                    </button>
                    <button
                      className="cancel-button"
                      onClick={() => {
                        setSelectedReservation(reservation);
                        handleRespondToSuggestion("refuse");
                      }}
                    >
                      Refuser
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showBookingModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content-particulier">
            <h3>Confirmer la réservation</h3>
            <p>
              Vous êtes sur le point de réserver une collecte pour le{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>
              <br />
              Lieu: <strong>{selectedCollecte.location}</strong>
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowBookingModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleBookClick}>
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content-particulier">
            <h3>Collecte complète</h3>
            <p>
              La collecte du{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")} à{" "}
                {selectedCollecte.time}
              </strong>{" "}
              a atteint sa capacité maximale.
            </p>
            <p>
              Vous pouvez envoyer une demande à l'administrateur qui pourra
              l'accepter ou la refuser.
            </p>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowFullModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                }}
              >
                Fermer
              </button>
              <button className="confirm-button" onClick={handleRequestBooking}>
                Envoyer une demande
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && selectedReservation && (
        <div className="modal-overlay">
          <div className="modal-content-particulier">
            <h3>Suggérer une nouvelle date</h3>
            <p>
              Réservation actuelle: <strong>{selectedReservation.title}</strong>{" "}
              le {selectedReservation.date} à {selectedReservation.time}
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Nouvelle date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  value={newReportDate}
                  onChange={(e) => setNewReportDate(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedReservation(null);
                  setNewReportDate("");
                }}
              >
                Annuler
              </button>
              <button className="confirm-button" onClick={handleReportSubmit}>
                Suggérer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Particulier;
