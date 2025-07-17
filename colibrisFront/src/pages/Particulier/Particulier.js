import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./Particulier.css";
import axios from "axios";

function Particulier() {
  const [events, setEvents] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [availableCollectes, setAvailableCollectes] = useState([]);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [selectedTimeInterval, setSelectedTimeInterval] = useState("");
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [newReportDate, setNewReportDate] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tempLocation, setTempLocation] = useState("");
  const [userProfile, setUserProfile] = useState(null);
  const [useFreeCollecte, setUseFreeCollecte] = useState(false);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    setIsAuthenticated(!!token);

    if (token) {
      fetchUserProfile();
      fetchCollections();
      fetchReservations();
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/reg-auth/profile",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setUserProfile(response.data);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      toast.error("Erreur lors du chargement du profil utilisateur");
    }
  };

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
          const isValidDate = moment(event.date, "DD/MM/YYYY", true).isValid();
          if (!isValidDate) {
            console.warn(
              `Invalid date format for collection ${event._id}: ${event.date}`
            );
            return null;
          }

          const timeArray =
            Array.isArray(event.time) && event.time.length === 2
              ? event.time
              : ["N/A", "N/A"];
          const description = `Intervalles: ${timeArray.join(", ")} - Prix: ${
            event.prix ? event.prix.toFixed(2) : "0.00"
          } TND`;

          const parsedDate = moment(event.date, "DD/MM/YYYY").toDate();
          return {
            id: event._id,
            title: event.title || "Collecte",
            start: parsedDate,
            end: parsedDate,
            description,
            booked: false,
            bookingsCount: event.booked || 0,
            maxCapacity: event.maxCollection,
            classNames: event.maxCollection <= 0 ? ["full"] : ["available"],
            originalDate: event.date,
            time: timeArray,
            prix: event.prix || 0,
          };
        })
        .filter((event) => event !== null);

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
        reservationId: entry.reservation?._id || "N/A",
        title: entry.reservation.collection?.title || "N/A",
        date: entry.reservation.collection?.date
          ? moment(entry.reservation.collection.date).format("DD/MM/YYYY")
          : "N/A",
        time:
          entry.reservation.selectedTime ||
          entry.reservation.collection?.time[0] ||
          "N/A",
        location:
          entry.reservation.tempLocation ||
          userProfile?.location ||
          "Non spécifié",
        status: entry.reservation.status || "pending",
        isPaid: entry.reservation.isPaid || false,
        usedFreeCollecte: entry.reservation.usedFreeCollecte || false,
        tempLocation: entry.reservation.tempLocation || null,
        prix: entry.reservation.collection?.prix || 0,
        suggestedCollection: entry.reservation.suggestedCollection
          ? {
              id: entry.reservation.suggestedCollection._id,
              title: entry.reservation.suggestedCollection.title,
              date: moment(entry.reservation.suggestedCollection.date).format(
                "DD/MM/YYYY"
              ),
              time: entry.reservation.suggestedCollection.time[0],
              prix: entry.reservation.suggestedCollection.prix || 0,
            }
          : null,
      }));

      setReservations(formattedReservations);

      setEvents((prevEvents) =>
        prevEvents.map((ev) => {
          const isBooked = history.some(
            (entry) =>
              entry.reservation?.collection?._id === ev.id &&
              entry.reservation.status === "confirmed"
          );
          return {
            ...ev,
            booked: isBooked,
            classNames: isBooked
              ? ["booked"]
              : ev.maxCapacity <= 0
              ? ["full"]
              : ["available"],
          };
        })
      );
    } catch (error) {
      console.error("Error fetching reservations:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      toast.error("Erreur lors du chargement des réservations");
      setReservations([]);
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
      setSelectedTimeInterval(fullCollecte.time[0] || "");
      setShowFullModal(true);
      return;
    }

    setSelectedCollecte(collectesForDate[0]);
    setSelectedTimeInterval(collectesForDate[0].time[0] || "");
    setShowBookingModal(true);
  };

  const handleBookClick = () => {
    if (!selectedCollecte || !selectedDate || !selectedTimeInterval) {
      toast.error("Veuillez sélectionner un intervalle horaire");
      return;
    }
    setShowBookingModal(false);
    setShowPaymentModal(true);
  };

  const handleConfirmPaymentChoice = async () => {
    const reservationLocation =
      tempLocation || userProfile?.location || "Non spécifié";

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {
          tempLocation: reservationLocation,
          selectedTime: selectedTimeInterval,
          useFreeCollecte,
        },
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

      setShowPaymentModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      setTempLocation("");
      setSelectedTimeInterval("");
      setUseFreeCollecte(false);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    } catch (error) {
      console.error("Error booking collection:", error);
      toast.error(error.response?.data?.msg || "Erreur lors de la réservation");
    }
  };

  const handleRequestBooking = async () => {
    if (!selectedCollecte || !selectedDate || !selectedTimeInterval) {
      toast.error("Veuillez sélectionner un intervalle horaire");
      return;
    }

    const reservationLocation =
      tempLocation || userProfile?.location || "Non spécifié";

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {
          tempLocation: reservationLocation,
          selectedTime: selectedTimeInterval,
          useFreeCollecte: false, // No free collectes for pending requests
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      setShowFullModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      setTempLocation("");
      setSelectedTimeInterval("");
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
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
        { selectedTime: matchingCollection.time[0] },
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
        {
          decision,
          selectedTime: selectedReservation.suggestedCollection.time,
        },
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
          fixedWeekCount={false}
          dateClick={handleDateClick}
          selectable={true}
          dayCellClassNames={(arg) => {
            const event = events.find((e) =>
              moment(e.start).isSame(arg.date, "day")
            );
            return event ? event.classNames : [];
          }}
        />
        <ToastContainer />
      </div>

      <div className="reservations-container">
        <h3>Vos réservations</h3>
        <h4>Gérez vos réservations de collecte existantes</h4>
        <div className="reservations-list">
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
                  <p>
                    Prix:{" "}
                    {reservation.prix ? reservation.prix.toFixed(2) : "0.00"}{" "}
                    TND
                  </p>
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
                      {reservation.usedFreeCollecte
                        ? "Collecte gratuite utilisée"
                        : reservation.isPaid
                        ? "Payé ✓"
                        : "Non payé ✗"}
                    </span>
                  </div>
                  {reservation.status === "reported" &&
                    reservation.suggestedCollection && (
                      <div className="suggested-collection">
                        <p>
                          <strong>Nouvelle collecte suggérée :</strong>
                        </p>
                        <p>
                          Titre:{" "}
                          {reservation.suggestedCollection.title || "N/A"}
                        </p>
                        <p>
                          Date: {reservation.suggestedCollection.date || "N/A"}
                        </p>
                        <p>
                          Heure: {reservation.suggestedCollection.time || "N/A"}
                        </p>
                        <p>
                          Prix:{" "}
                          {reservation.suggestedCollection.prix
                            ? reservation.suggestedCollection.prix.toFixed(2)
                            : "0.00"}{" "}
                          TND
                        </p>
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
                  {reservation.status === "reported" &&
                    reservation.suggestedCollection && (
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
      </div>

      {showBookingModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content-particulier">
            <h3>Confirmer la réservation</h3>
            <p>
              Vous êtes sur le point de réserver une collecte pour le{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")}
              </strong>
            </p>
            <p>
              Prix:{" "}
              {selectedCollecte.prix
                ? selectedCollecte.prix.toFixed(2)
                : "0.00"}{" "}
              TND
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Intervalle horaire <span className="required">*</span>
                </label>
                <div className="custom-radio-group">
                  {(Array.isArray(selectedCollecte.time)
                    ? selectedCollecte.time
                    : []
                  ).map((interval) => (
                    <label key={interval} className="custom-radio-label">
                      <input
                        type="radio"
                        name="timeInterval"
                        value={interval}
                        checked={selectedTimeInterval === interval}
                        onChange={(e) =>
                          setSelectedTimeInterval(e.target.value)
                        }
                        required
                      />
                      {interval}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Choisir un lieu temporaire (facultatif)</label>
                <div ref={mapRef} className="leaflet-container"></div>
                <ModalMapInitializer
                  mapRef={mapRef}
                  mapInstanceRef={mapInstanceRef}
                  markerRef={markerRef}
                  setTempLocation={setTempLocation}
                  toast={toast}
                />
                {tempLocation && (
                  <p>Emplacement sélectionné : {tempLocation}</p>
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowBookingModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                  setTempLocation("");
                  setSelectedTimeInterval("");
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.remove();
                    mapInstanceRef.current = null;
                    markerRef.current = null;
                  }
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f4f5f7",
                  color: "#333",
                  border: "1px solid #d9d9d9",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Annuler
              </button>
              <button
                className="confirm-button"
                onClick={handleBookClick}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0052cc",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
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
                {selectedTimeInterval}
              </strong>{" "}
              a atteint sa capacité maximale.
            </p>
            <p>
              Prix:{" "}
              {selectedCollecte.prix
                ? selectedCollecte.prix.toFixed(2)
                : "0.00"}{" "}
              TND
            </p>
            <p>
              Vous pouvez envoyer une demande à l'administrateur qui pourra
              l'accepter ou la refuser.
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Intervalle horaire <span className="required">*</span>
                </label>
                <div className="custom-radio-group">
                  {(Array.isArray(selectedCollecte.time)
                    ? selectedCollecte.time
                    : []
                  ).map((interval) => (
                    <label key={interval} className="custom-radio-label">
                      <input
                        type="radio"
                        name="timeInterval"
                        value={interval}
                        checked={selectedTimeInterval === interval}
                        onChange={(e) =>
                          setSelectedTimeInterval(e.target.value)
                        }
                        required
                      />
                      {interval}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Choisir un lieu temporaire (facultatif)</label>
                <div ref={mapRef} className="leaflet-container"></div>
                <ModalMapInitializer
                  mapRef={mapRef}
                  mapInstanceRef={mapInstanceRef}
                  markerRef={markerRef}
                  setTempLocation={setTempLocation}
                  toast={toast}
                />
                {tempLocation && (
                  <p>Emplacement sélectionné : {tempLocation}</p>
                )}
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowFullModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                  setTempLocation("");
                  setSelectedTimeInterval("");
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.remove();
                    mapInstanceRef.current = null;
                    markerRef.current = null;
                  }
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f4f5f7",
                  color: "#333",
                  border: "1px solid #d9d9d9",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Fermer
              </button>
              <button
                className="confirm-button"
                onClick={handleRequestBooking}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0052cc",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Envoyer une demande
              </button>
            </div>
          </div>
        </div>
      )}

      {showPaymentModal && selectedDate && selectedCollecte && (
        <div className="modal-overlay">
          <div className="modal-content-particulier">
            <h3>Choisir le mode de paiement</h3>
            <p>
              Vous êtes sur le point de réserver une collecte pour le{" "}
              <strong>
                {moment(selectedDate).format("dddd DD MMMM YYYY")}
              </strong>
            </p>
            <p>
              Prix:{" "}
              {selectedCollecte.prix
                ? selectedCollecte.prix.toFixed(2)
                : "0.00"}{" "}
              TND
            </p>
            <div className="modal-form">
              <div className="form-group">
                <label>
                  Mode de paiement <span className="required">*</span>
                </label>
                <div className="custom-radio-group">
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="money"
                      checked={!useFreeCollecte}
                      onChange={() => setUseFreeCollecte(false)}
                    />
                    Payer avec de l'argent
                  </label>
                  <label className="custom-radio-label">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="freeCollecte"
                      checked={useFreeCollecte}
                      onChange={() => setUseFreeCollecte(true)}
                      disabled={
                        !userProfile?.freeCollectes ||
                        userProfile.freeCollectes <= 0
                      }
                    />
                    Utiliser une collecte gratuite (
                    {userProfile?.freeCollectes || 0} disponible
                    {userProfile?.freeCollectes !== 1 ? "s" : ""})
                  </label>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button
                className="cancel-button"
                onClick={() => {
                  setShowPaymentModal(false);
                  setUseFreeCollecte(false);
                  setShowBookingModal(true); // Reopen booking modal
                }}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f4f5f7",
                  color: "#333",
                  border: "1px solid #d9d9d9",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Retour
              </button>
              <button
                className="confirm-button"
                onClick={handleConfirmPaymentChoice}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0052cc",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Confirmer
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
            <p>
              Prix:{" "}
              {selectedReservation.prix
                ? selectedReservation.prix.toFixed(2)
                : "0.00"}{" "}
              TND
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
                  style={{
                    width: "100%",
                    padding: "8px",
                    border: "1px solid #d9d9d9",
                    borderRadius: "4px",
                    fontSize: "14px",
                  }}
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
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#f4f5f7",
                  color: "#333",
                  border: "1px solid #d9d9d9",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Annuler
              </button>
              <button
                className="confirm-button"
                onClick={handleReportSubmit}
                style={{
                  padding: "8px 16px",
                  backgroundColor: "#0052cc",
                  color: "#fff",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                Suggérer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ModalMapInitializer({
  mapRef,
  mapInstanceRef,
  markerRef,
  setTempLocation,
  toast,
}) {
  useEffect(() => {
    if (mapRef.current) {
      import("leaflet").then((L) => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          return;
        }

        mapInstanceRef.current = L.map(mapRef.current, {
          center: [36.8065, 10.1815], // Default to Tunis, Tunisia
          zoom: 8,
          zoomControl: true,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapInstanceRef.current);

        mapInstanceRef.current.on("click", async (e) => {
          const { lat, lng } = e.latlng;
          if (markerRef.current) {
            markerRef.current.setLatLng([lat, lng]);
          } else {
            markerRef.current = L.marker([lat, lng]).addTo(
              mapInstanceRef.current
            );
          }

          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
              {
                headers: {
                  "User-Agent": "YourAppName/1.0 (your.email@example.com)",
                },
              }
            );
            const data = await response.json();
            const location =
              data.display_name || `${lat.toFixed(6)},${lng.toFixed(6)}`;
            setTempLocation(location);
          } catch (error) {
            console.error("Error reverse geocoding:", error);
            toast.error("Erreur lors de la récupération de la localisation");
            setTempLocation(`${lat.toFixed(6)},${lng.toFixed(6)}`);
          }
        });

        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 0);

        return () => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
            markerRef.current = null;
          }
        };
      });
    }
  }, [mapRef, mapInstanceRef, markerRef, setTempLocation, toast]);

  return null;
}

export default Particulier;
