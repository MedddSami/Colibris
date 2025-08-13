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
  const [showCombinedModal, setShowCombinedModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showFullModal, setShowFullModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [newReportDate, setNewReportDate] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [tempLocation, setTempLocation] = useState("");
  const [tempLat, setTempLat] = useState(null); // New state for latitude
  const [tempLng, setTempLng] = useState(null); // New state for longitude
  const [tempPhone, setTempPhone] = useState("");
  const [collectionType, setCollectionType] = useState("");
  const [collectionTypeOther, setCollectionTypeOther] = useState("");
  const [estimatedVolume, setEstimatedVolume] = useState("");
  const [estimatedVolumeOther, setEstimatedVolumeOther] = useState("");
  const [userProfile, setUserProfile] = useState(null);
  const [useFreeCollecte, setUseFreeCollecte] = useState(false);
  const [availableCollectes, setAvailableCollectes] = useState([]);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [selectedTimeInterval, setSelectedTimeInterval] = useState("");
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
      console.error(
        "Erreur lors de la récupération du profil utilisateur:",
        error
      );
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
              `Format de date invalide pour la collecte ${event._id}: ${event.date}`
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
            classNames:
              event.maxCollection <= 0
                ? ["particulier-full"]
                : ["particulier-available"],
            originalDate: event.date,
            time: timeArray,
            prix: event.prix || 0,
          };
        })
        .filter((event) => event !== null);

      setEvents(formattedEvents);
    } catch (error) {
      console.error("Erreur lors de la récupération des collectes:", error);
      toast.error("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/history", {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 5000,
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
        tempPhone: entry.reservation.tempPhone || "Non spécifié",
        status: entry.reservation.status || "pending",
        isPaid: entry.reservation.isPaid || false,
        usedFreeCollecte: entry.reservation.usedFreeCollecte || false,
        tempLocation: entry.reservation.tempLocation || null,
        prix: entry.reservation.collection?.prix || 0,
        collectionType: entry.reservation.collectionType || "N/A",
        collectionTypeOther: entry.reservation.collectionTypeOther || "",
        estimatedVolume: entry.reservation.estimatedVolume || "N/A",
        estimatedVolumeOther: entry.reservation.estimatedVolumeOther || "",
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
              ? ["particulier-booked"]
              : ev.maxCapacity <= 0
              ? ["particulier-full"]
              : ["particulier-available"],
          };
        })
      );
    } catch (error) {
      console.error("Erreur lors de la récupération des réservations:", {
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
    setShowCombinedModal(true);
  };

  const handleConfirmBooking = async () => {
    if (
      !selectedCollecte ||
      !selectedDate ||
      !selectedTimeInterval ||
      !collectionType ||
      !estimatedVolume
    ) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (tempPhone && !/^\d{8}$/.test(tempPhone)) {
      toast.error(
        "Le numéro de téléphone temporaire doit comporter 8 chiffres"
      );
      return;
    }

    if (collectionType === "Autre" && !collectionTypeOther) {
      toast.error("Veuillez préciser le type de collecte pour 'Autre'");
      return;
    }

    if (estimatedVolume === "Autre" && !estimatedVolumeOther) {
      toast.error("Veuillez préciser le volume estimé pour 'Autre'");
      return;
    }

    const reservationLocation =
      tempLocation || userProfile?.location || "Non spécifié";
    const reservationLat = tempLocation ? tempLat : userProfile?.latitude;
    const reservationLng = tempLocation ? tempLng : userProfile?.longitude;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {
          tempLocation: reservationLocation,
          lat: reservationLat,
          lng: reservationLng,
          selectedTime: selectedTimeInterval,
          useFreeCollecte,
          tempPhone,
          collectionType,
          collectionTypeOther:
            collectionType === "Autre" ? collectionTypeOther : null,
          estimatedVolume,
          estimatedVolumeOther:
            estimatedVolume === "Autre" ? estimatedVolumeOther : null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Réservation réussie");
      await fetchReservations();
      setAvailableCollectes((prev) =>
        prev.map((c) =>
          c._id === selectedCollecte._id
            ? { ...c, maxCollection: c.maxCollection - 1 }
            : c
        )
      );

      setShowCombinedModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      setTempLocation("");
      setTempLat(null);
      setTempLng(null);
      setTempPhone("");
      setCollectionType("");
      setCollectionTypeOther("");
      setEstimatedVolume("");
      setEstimatedVolumeOther("");
      setSelectedTimeInterval("");
      setUseFreeCollecte(false);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    } catch (error) {
      console.error("Erreur lors de la réservation:", error);
      toast.error(error.response?.data?.msg || "Erreur lors de la réservation");
    }
  };

  const handleRequestBooking = async () => {
    if (
      !selectedCollecte ||
      !selectedDate ||
      !selectedTimeInterval ||
      !collectionType ||
      !estimatedVolume
    ) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (tempPhone && !/^\d{8}$/.test(tempPhone)) {
      toast.error(
        "Le numéro de téléphone temporaire doit comporter 8 chiffres"
      );
      return;
    }

    if (collectionType === "Autre" && !collectionTypeOther) {
      toast.error("Veuillez préciser le type de collecte pour 'Autre'");
      return;
    }

    if (estimatedVolume === "Autre" && !estimatedVolumeOther) {
      toast.error("Veuillez préciser le volume estimé pour 'Autre'");
      return;
    }

    const reservationLocation =
      tempLocation || userProfile?.location || "Non spécifié";
    const reservationLat = tempLocation ? tempLat : userProfile?.latitude;
    const reservationLng = tempLocation ? tempLng : userProfile?.longitude;

    try {
      const response = await axios.post(
        `http://localhost:5001/book-collection/${selectedCollecte._id}`,
        {
          tempLocation: reservationLocation,
          lat: reservationLat,
          lng: reservationLng,
          selectedTime: selectedTimeInterval,
          useFreeCollecte: false,
          tempPhone,
          collectionType,
          collectionTypeOther:
            collectionType === "Autre" ? collectionTypeOther : null,
          estimatedVolume,
          estimatedVolumeOther:
            estimatedVolume === "Autre" ? estimatedVolumeOther : null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);
      setShowFullModal(false);
      setSelectedCollecte(null);
      setSelectedDate(null);
      setTempLocation("");
      setTempLat(null);
      setTempLng(null);
      setTempPhone("");
      setCollectionType("");
      setCollectionTypeOther("");
      setEstimatedVolume("");
      setEstimatedVolumeOther("");
      setSelectedTimeInterval("");
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
      await fetchReservations();
    } catch (error) {
      console.error("Erreur lors de la demande de réservation:", error);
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
      console.error("Erreur lors de l'annulation de la réservation:", error);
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
      console.error("Erreur lors de la suggestion de date:", error);
      toast.error(error.response?.data);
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
      console.error("Erreur lors de la réponse à la suggestion:", error);
      toast.error(
        error.response?.data?.msg || "Erreur lors de la réponse à la suggestion"
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="particulier-auth-prompt-container">
        <p className="particulier-auth-prompt-text-title">
          Connectez-vous pour réserver
        </p>
        <button
          className="particulier-auth-button particulier-login-button"
          onClick={() => navigate("/login")}
        >
          Se connecter
        </button>
        <p className="particulier-auth-prompt-text">
          Vous n'avez pas un compte ?{" "}
          <button
            className="particulier-auth-button particulier-signup-button"
            onClick={() => navigate("/signup")}
          >
            Inscrivez-vous
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="particulier-main-container">
      <div className="particulier-calendar-container">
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

      <div className="particulier-reservations-container">
        <h3>Historique des réservations</h3>
        <h4>Consultez vos réservations passées</h4>
        <div className="particulier-reservations-list">
          {reservations.length === 0 ? (
            <p>Aucune réservation passée trouvée.</p>
          ) : (
            reservations
              .filter((reservation) =>
                moment(reservation.date, "DD/MM/YYYY").isBefore(moment(), "day")
              )
              .map((reservation) => (
                <div
                  key={reservation.id}
                  className="particulier-reservation-item"
                >
                  <div>
                    <strong>{reservation.title}</strong>
                    <p>
                      {reservation.date} <br />
                      {reservation.time}
                    </p>
                    <p>Lieu: {reservation.location}</p>
                    <p>Téléphone temporaire: {reservation.tempPhone}</p>
                    <p>
                      Type de collecte: {reservation.collectionType}
                      {reservation.collectionTypeOther
                        ? `: ${reservation.collectionTypeOther}`
                        : ""}
                    </p>
                    <p>
                      Volume estimé: {reservation.estimatedVolume}
                      {reservation.estimatedVolumeOther
                        ? `: ${reservation.estimatedVolumeOther}`
                        : ""}
                    </p>
                    <p>
                      Prix:{" "}
                      {reservation.prix ? reservation.prix.toFixed(2) : "0.00"}{" "}
                      TND
                    </p>
                    <div className="particulier-reservation-status">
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
                    {["pending", "confirmed"].includes(reservation.status) && (
                      <div className="particulier-reservation-actions">
                        <button
                          className="particulier-cancel-button"
                          onClick={() =>
                            handleCancelClick(reservation.reservationId)
                          }
                        >
                          Annuler
                        </button>
                        <button
                          className="particulier-report-button"
                          onClick={() => handleReportClick(reservation)}
                        >
                          Reporter
                        </button>
                      </div>
                    )}
                    {reservation.status === "reported" &&
                      reservation.suggestedCollection && (
                        <div className="particulier-reservation-actions">
                          <button
                            className="particulier-reschedule-button"
                            onClick={() => {
                              setSelectedReservation(reservation);
                              setShowRescheduleModal(true);
                            }}
                          >
                            Répondre à la suggestion
                          </button>
                        </div>
                      )}
                  </div>
                </div>
              ))
          )}
        </div>
      </div>

      {showCombinedModal && selectedDate && selectedCollecte && (
        <div className="particulier-modal-overlay">
          <div className="particulier-modal-content">
            <h3>Réserver une collecte</h3>
            <p>
              Collecte: <strong>{selectedCollecte.title}</strong>
            </p>
            <p>
              Date:{" "}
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
            <div className="particulier-modal-form">
              <div className="particulier-form-group">
                <label>
                  Intervalle horaire{" "}
                  <span className="particulier-required">*</span>
                </label>
                <div className="particulier-custom-radio-group">
                  {(Array.isArray(selectedCollecte.time)
                    ? selectedCollecte.time
                    : []
                  ).map((interval) => (
                    <label
                      key={interval}
                      className="particulier-custom-radio-label"
                    >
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
              <div className="particulier-form-group">
                <label>
                  Type de collecte{" "}
                  <span className="particulier-required">*</span>
                </label>
                <select
                  className="particulier-select"
                  value={collectionType}
                  onChange={(e) => setCollectionType(e.target.value)}
                  required
                >
                  <option value="">Sélectionner...</option>
                  <option value="Plastique">Plastique</option>
                  <option value="Papier">Papier</option>
                  <option value="Verre">Verre</option>
                  <option value="Canettes">Canettes</option>
                  <option value="Mixte">Mixte</option>
                  <option value="Autre">Autre</option>
                </select>
                {collectionType === "Autre" && (
                  <input
                    type="text"
                    value={collectionTypeOther}
                    onChange={(e) => setCollectionTypeOther(e.target.value)}
                    placeholder="Préciser le type"
                    className="particulier-sub-input"
                  />
                )}
              </div>
              <div className="particulier-form-group">
                <label>
                  Volume estimé <span className="particulier-required">*</span>
                </label>
                <select
                  className="particulier-select"
                  value={estimatedVolume}
                  onChange={(e) => setEstimatedVolume(e.target.value)}
                  required
                >
                  <option value="">Sélectionner...</option>
                  <option value="Un sac (20-30L)">Un sac (20-30L)</option>
                  <option value="Carton (30-50L)">Carton (30-50L)</option>
                  <option value="Plusieurs sacs">Plusieurs sacs</option>
                  <option value="Autre">Autre</option>
                </select>
                {estimatedVolume === "Autre" && (
                  <input
                    type="text"
                    value={estimatedVolumeOther}
                    onChange={(e) => setEstimatedVolumeOther(e.target.value)}
                    placeholder="Préciser le volume"
                    className="particulier-sub-input"
                  />
                )}
              </div>
              <div className="particulier-form-group">
                <label>
                  Mode de paiement{" "}
                  <span className="particulier-required">*</span>
                </label>
                <div className="particulier-custom-radio-group">
                  <label className="particulier-custom-radio-label">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="money"
                      checked={!useFreeCollecte}
                      onChange={() => setUseFreeCollecte(false)}
                    />
                    Payer avec de l'argent
                  </label>
                  <label className="particulier-custom-radio-label">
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
            <div className="particulier-modal-actions">
              <button
                className="particulier-cancel-button"
                onClick={() => {
                  setShowCombinedModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                  setTempLocation("");
                  setTempLat(null);
                  setTempLng(null);
                  setTempPhone("");
                  setCollectionType("");
                  setCollectionTypeOther("");
                  setEstimatedVolume("");
                  setEstimatedVolumeOther("");
                  setSelectedTimeInterval("");
                  setUseFreeCollecte(false);
                }}
              >
                Annuler
              </button>
              <button
                className="particulier-reschedule-button"
                onClick={() => setShowEditModal(true)}
              >
                Modifier
              </button>
              <button
                className="particulier-confirm-button"
                onClick={handleConfirmBooking}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedDate && selectedCollecte && (
        <div className="particulier-modal-overlay">
          <div className="particulier-modal-content">
            <h3>Modifier les détails</h3>
            <div className="particulier-modal-form">
              <div className="particulier-form-group">
                <label>Choisir un lieu temporaire (facultatif)</label>
                <div
                  ref={mapRef}
                  className="particulier-leaflet-container"
                ></div>
                <ModalMapInitializer
                  mapRef={mapRef}
                  mapInstanceRef={mapInstanceRef}
                  markerRef={markerRef}
                  setTempLocation={setTempLocation}
                  setTempLat={setTempLat}
                  setTempLng={setTempLng}
                  toast={toast}
                />
                {tempLocation && (
                  <p>Emplacement sélectionné : {tempLocation}</p>
                )}
              </div>
              <div className="particulier-form-group">
                <label>Téléphone temporaire (facultatif)</label>
                <input
                  type="text"
                  value={tempPhone}
                  onChange={(e) => setTempPhone(e.target.value)}
                  placeholder="Entrez un numéro de téléphone (8 chiffres)"
                  className="particulier-date-input"
                />
              </div>
            </div>
            <div className="particulier-modal-actions">
              <button
                className="particulier-cancel-button"
                onClick={() => {
                  setShowEditModal(false);
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.remove();
                    mapInstanceRef.current = null;
                    markerRef.current = null;
                  }
                }}
              >
                Annuler
              </button>
              <button
                className="particulier-confirm-button"
                onClick={() => setShowEditModal(false)}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullModal && selectedDate && selectedCollecte && (
        <div className="particulier-modal-overlay">
          <div className="particulier-modal-content">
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
            <div className="particulier-modal-form">
              <div className="particulier-form-group">
                <label>
                  Intervalle horaire{" "}
                  <span className="particulier-required">*</span>
                </label>
                <div className="particulier-custom-radio-group">
                  {(Array.isArray(selectedCollecte.time)
                    ? selectedCollecte.time
                    : []
                  ).map((interval) => (
                    <label
                      key={interval}
                      className="particulier-custom-radio-label"
                    >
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
              <div className="particulier-form-group">
                <label>
                  Type de collecte{" "}
                  <span className="particulier-required">*</span>
                </label>
                <select
                  className="particulier-select"
                  value={collectionType}
                  onChange={(e) => setCollectionType(e.target.value)}
                  required
                >
                  <option value="">Sélectionner...</option>
                  <option value="Plastique">Plastique</option>
                  <option value="Papier">Papier</option>
                  <option value="Verre">Verre</option>
                  <option value="Canettes">Canettes</option>
                  <option value="Mixte">Mixte</option>
                  <option value="Autre">Autre</option>
                </select>
                {collectionType === "Autre" && (
                  <input
                    type="text"
                    value={collectionTypeOther}
                    onChange={(e) => setCollectionTypeOther(e.target.value)}
                    placeholder="Préciser le type"
                    className="particulier-sub-input"
                  />
                )}
              </div>
              <div className="particulier-form-group">
                <label>
                  Volume estimé <span className="particulier-required">*</span>
                </label>
                <select
                  className="particulier-select"
                  value={estimatedVolume}
                  onChange={(e) => setEstimatedVolume(e.target.value)}
                  required
                >
                  <option value="">Sélectionner...</option>
                  <option value="Un sac (20-30L)">Un sac (20-30L)</option>
                  <option value="Carton (30-50L)">Carton (30-50L)</option>
                  <option value="Plusieurs sacs">Plusieurs sacs</option>
                  <option value="Autre">Autre</option>
                </select>
                {estimatedVolume === "Autre" && (
                  <input
                    type="text"
                    value={estimatedVolumeOther}
                    onChange={(e) => setEstimatedVolumeOther(e.target.value)}
                    placeholder="Préciser le volume"
                    className="particulier-sub-input"
                  />
                )}
              </div>
              <div className="particulier-form-group">
                <label>Choisir un lieu temporaire (facultatif)</label>
                <div
                  ref={mapRef}
                  className="particulier-leaflet-container"
                ></div>
                <ModalMapInitializer
                  mapRef={mapRef}
                  mapInstanceRef={mapInstanceRef}
                  markerRef={markerRef}
                  setTempLocation={setTempLocation}
                  setTempLat={setTempLat}
                  setTempLng={setTempLng}
                  toast={toast}
                />
                {tempLocation && (
                  <p>Emplacement sélectionné : {tempLocation}</p>
                )}
              </div>
              <div className="particulier-form-group">
                <label>Téléphone temporaire (facultatif)</label>
                <input
                  type="text"
                  value={tempPhone}
                  onChange={(e) => setTempPhone(e.target.value)}
                  placeholder="Entrez un numéro de téléphone (8 chiffres)"
                  className="particulier-date-input"
                />
              </div>
            </div>
            <div className="particulier-modal-actions">
              <button
                className="particulier-cancel-button"
                onClick={() => {
                  setShowFullModal(false);
                  setSelectedCollecte(null);
                  setSelectedDate(null);
                  setTempLocation("");
                  setTempLat(null);
                  setTempLng(null);
                  setTempPhone("");
                  setCollectionType("");
                  setCollectionTypeOther("");
                  setEstimatedVolume("");
                  setEstimatedVolumeOther("");
                  setSelectedTimeInterval("");
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.remove();
                    mapInstanceRef.current = null;
                    markerRef.current = null;
                  }
                }}
              >
                Fermer
              </button>
              <button
                className="particulier-confirm-button"
                onClick={handleRequestBooking}
              >
                Envoyer une demande
              </button>
            </div>
          </div>
        </div>
      )}

      {showReportModal && selectedReservation && (
        <div className="particulier-modal-overlay">
          <div className="particulier-modal-content">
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
            <div className="particulier-modal-form">
              <div className="particulier-form-group">
                <label>
                  Nouvelle date <span className="particulier-required">*</span>
                </label>
                <input
                  type="date"
                  value={newReportDate}
                  onChange={(e) => setNewReportDate(e.target.value)}
                  required
                  className="particulier-date-input"
                />
              </div>
            </div>
            <div className="particulier-modal-actions">
              <button
                className="particulier-cancel-button"
                onClick={() => {
                  setShowReportModal(false);
                  setSelectedReservation(null);
                  setNewReportDate("");
                }}
              >
                Annuler
              </button>
              <button
                className="particulier-confirm-button"
                onClick={handleReportSubmit}
              >
                Suggérer
              </button>
            </div>
          </div>
        </div>
      )}

      {showRescheduleModal && selectedReservation && (
        <div className="particulier-modal-overlay">
          <div className="particulier-modal-content">
            <h3>Répondre à la suggestion</h3>
            <p>
              Nouvelle collecte suggérée:{" "}
              <strong>{selectedReservation.suggestedCollection.title}</strong>
            </p>
            <p>Date: {selectedReservation.suggestedCollection.date}</p>
            <p>Heure: {selectedReservation.suggestedCollection.time}</p>
            <p>
              Prix:{" "}
              {selectedReservation.suggestedCollection.prix
                ? selectedReservation.suggestedCollection.prix.toFixed(2)
                : "0.00"}{" "}
              TND
            </p>
            <div className="particulier-modal-actions">
              <button
                className="particulier-cancel-button"
                onClick={() => {
                  handleRespondToSuggestion("refuse");
                }}
              >
                Refuser
              </button>
              <button
                className="particulier-confirm-button"
                onClick={() => {
                  handleRespondToSuggestion("accept");
                }}
              >
                Accepter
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
  setTempLat,
  setTempLng,
  toast,
}) {
  useEffect(() => {
    if (mapRef.current) {
      import("leaflet").then((L) => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
          return;
        }

        // Initialize the map
        mapInstanceRef.current = L.map(mapRef.current, {
          center: [36.8065, 10.1815], // Default to Tunis, Tunisia
          zoom: 8,
          zoomControl: true,
        });

        // Add the tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapInstanceRef.current);

        // Create custom marker icon
        const markerIcon = L.icon({
          iconUrl:
            "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
          iconRetinaUrl:
            "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
          shadowUrl:
            "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          shadowSize: [41, 41],
        });

        // Handle map click events
        mapInstanceRef.current.on("click", async (e) => {
          const { lat, lng } = e.latlng;

          // Remove existing marker if any
          if (markerRef.current) {
            markerRef.current.remove();
          }

          // Add new marker at clicked location
          markerRef.current = L.marker([lat, lng], {
            icon: markerIcon,
          }).addTo(mapInstanceRef.current);

          // Update location states
          setTempLat(lat);
          setTempLng(lng);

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

            // Optional: Add popup to marker with location name
            markerRef.current.bindPopup(location).openPopup();
          } catch (error) {
            console.error(
              "Erreur lors de la récupération de la localisation:",
              error
            );
            toast.error("Erreur lors de la récupération de la localisation");
            setTempLocation(`${lat.toFixed(6)},${lng.toFixed(6)}`);
          }
        });

        // Invalidate map size after initialization
        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 0);

        // Cleanup function
        return () => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.remove();
            mapInstanceRef.current = null;
          }
          if (markerRef.current) {
            markerRef.current.remove();
            markerRef.current = null;
          }
        };
      });
    }
  }, [
    mapRef,
    mapInstanceRef,
    markerRef,
    setTempLocation,
    setTempLat,
    setTempLng,
    toast,
  ]);

  return null;
}

export default Particulier;
