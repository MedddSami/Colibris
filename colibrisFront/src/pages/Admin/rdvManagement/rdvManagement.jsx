/*import { useState, useEffect } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import fr from "date-fns/locale/fr";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./rdvManagement.css";
import axios from "axios";
import moment from "moment";

// Date-fns localization setup for French
const locales = {
  fr: fr,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [maxCollection, setMaxCollection] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCollecteActionModalOpen, setIsCollecteActionModalOpen] = useState(false);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [calendarDate, setCalendarDate] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("desc");
  const [editingReservation, setEditingReservation] = useState(null);
  const [newReservationDate, setNewReservationDate] = useState("");
  const reservationsPerPage = 10;

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchCollectes();
    fetchReservations();
  }, []);

  const fetchCollectes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const calendarEvents = response.data.map((collecte) => {
        const dateParts = collecte.date.split('/');
        const [day, month, year] = dateParts;
        const [hours, minutes] = collecte.time.split(":");
        const startDate = new Date(year, month - 1, day, hours, minutes);
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 2);

        return {
          id: collecte._id,
          title: collecte.title || "Collecte",
          start: startDate,
          end: endDate,
          location: collecte.location,
          time: collecte.time,
          originalDate: `${year}-${month}-${day}`,
          maxCollection: collecte.maxCollection,
          booked: collecte.booked,
        };
      });

      setCollectes(calendarEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      alert("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formattedReservations = response.data.reservations.map((res) => {
        let formattedDateTime = "N/A";
        if (res.collection?.date) {
          const isDateObject = res.collection.date instanceof Date || new Date(res.collection.date).toString() !== "Invalid Date";
          const momentDate = isDateObject ? moment(res.collection.date) : moment(res.collection.date, "DD/MM/YYYY");
          if (momentDate.isValid()) {
            formattedDateTime = `${momentDate.format("DD/MM/YYYY")} ${res.collection?.time || "N/A"}`;
          }
        }

        return {
          _id: res._id,
          collecteId: res.collection?._id || "N/A",
          collecteTitle: res.collection?.title || "N/A",
          date: formattedDateTime,
          time: res.collection?.time || "N/A",
          userName: res.user?.name || "N/A",
          userEmail: res.user?.email || "N/A",
          userPhone: res.user?.number || "N/A",
          userLocation: res.user?.location || "N/A",
          status: res.status || "pending",
          isPaid: res.isPaid || false,
          createdAt: res.createdAt || new Date(),
        };
      });

      setReservations(formattedReservations);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      alert("Erreur lors du chargement des réservations");
    }
  };

  const ajouterCollecte = async () => {
    if (!selectedDate || !selectedTime || !location || !title || !maxCollection) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      const newCollecte = {
        title,
        date: moment(selectedDate).format("DD/MM/YYYY"),
        time: selectedTime,
        location,
        maxCollection: parseInt(maxCollection),
      };

      let response;
      if (selectedCollecte) {
        response = await axios.put(
          `http://localhost:5001/admin/collection/${selectedCollecte.id}`,
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(
          "http://localhost:5001/admin/set-collection-dates",
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      const [year, month, day] = selectedDate.split("-");
      const [hours, minutes] = selectedTime.split(":");
      const startDate = new Date(year, month - 1, day, hours, minutes);
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + 2);

      const newCalendarEvent = {
        id: response.data._id,
        title: title,
        start: startDate,
        end: endDate,
        location: location,
        time: selectedTime,
        originalDate: selectedDate,
        maxCollection: parseInt(maxCollection),
      };

      if (selectedCollecte) {
        setCollectes(collectes.map((c) => (c.id === selectedCollecte.id ? newCalendarEvent : c)));
      } else {
        setCollectes([...collectes, newCalendarEvent]);
      }

      setSelectedDate("");
      setSelectedTime("");
      setLocation("");
      setTitle("");
      setMaxCollection("");
      setIsModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte créée/modifiée avec succès");
    } catch (error) {
      console.error("Error managing collection:", error);
      alert(`Erreur lors de la gestion de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleSelectSlot = ({ start }) => {
    const year = start.getFullYear();
    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");

    setSelectedDate(`${year}-${month}-${day}`);
    setCalendarDate(start);
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedCollecte(event);
    setIsCollecteActionModalOpen(true);
  };

  const deleteCollecte = async () => {
    if (!selectedCollecte) return;

    try {
      await axios.delete(`http://localhost:5001/admin/collection/${selectedCollecte.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCollectes(collectes.filter((collecte) => collecte.id !== selectedCollecte.id));
      setIsCollecteActionModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte supprimée avec succès");
    } catch (error) {
      console.error("Error deleting collection:", error);
      alert(`Erreur lors de la suppression de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const editCollecte = () => {
    if (!selectedCollecte) return;

    setTitle(selectedCollecte.title);
    setSelectedDate(selectedCollecte.originalDate);
    setSelectedTime(selectedCollecte.time);
    setLocation(selectedCollecte.location);
    setMaxCollection(selectedCollecte.maxCollection.toString());
    setIsCollecteActionModalOpen(false);
    setIsModalOpen(true);
  };

  const updateReservationStatus = async (reservationId, action) => {
    try {
      const response = await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations to ensure latest state
      await fetchReservations();

      alert(`Réservation ${action === "accept" ? "acceptée" : "refusée"} avec succès`);
    } catch (error) {
      console.error("Error updating reservation status:", error);
      alert(`Erreur lors de la mise à jour du statut: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const markAsPaid = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}/mark-paid`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Réservation marquée comme payée avec succès");
    } catch (error) {
      console.error("Error marking reservation as paid:", error);
      alert(`Erreur lors du marquage comme payé: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleEditReservation = (reservation) => {
    if (reservation.status !== "pending") {
      alert("Les actions ne sont disponibles que pour les réservations en attente");
      return;
    }
    setEditingReservation(reservation);
    setNewReservationDate(reservation.date.split(" ")[0]); // Extract date part
    setIsEditModalOpen(true);
  };

  const saveEditedReservation = async () => {
    if (!newReservationDate) {
      alert("Veuillez sélectionner une date");
      return;
    }

    try {
      // Fetch available collections
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Find a collection matching the new date
      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(moment(newReservationDate, "YYYY-MM-DD"), "day")
      );

      if (!matchingCollection) {
        alert("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      if (!matchingCollection._id || !/^[0-9a-fA-F]{24}$/.test(matchingCollection._id)) {
        console.error("Invalid collection ID:", matchingCollection._id);
        alert("Erreur: ID de collecte invalide");
        return;
      }

      console.log("Suggesting new collection:", {
        reservationId: editingReservation._id,
        action: "suggest",
        suggestedCollectionId: matchingCollection._id,
      });

      // Send PATCH request to suggest new collection
      await axios.patch(
        `http://localhost:5001/admin/reservations/${editingReservation._id}`,
        {
          action: "suggest",
          suggestedCollectionId: matchingCollection._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Nouvelle date suggérée avec succès");
      setIsEditModalOpen(false);
      setEditingReservation(null);
      setNewReservationDate("");
    } catch (error) {
      console.error("Error updating reservation date:", error);
      alert(`Erreur lors de la suggestion de la nouvelle date: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const sortedReservations = [...reservations].sort((a, b) => {
    const dateA = new Date(a.createdAt || `${a.date.split(" ")[0]}T${a.time}`);
    const dateB = new Date(b.createdAt || `${b.date.split(" ")[0]}T${b.time}`);
    return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
  });

  const filteredReservations = sortedReservations.filter((reservation) => {
    const nameMatch =
      !nameFilter ||
      (reservation.userName?.toLowerCase().includes(nameFilter.toLowerCase()));

    const dateMatch = !dateFilter || (reservation.date.includes(dateFilter));

    return nameMatch && dateMatch;
  });

  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = filteredReservations.slice(indexOfFirstReservation, indexOfLastReservation);
  const totalPages = Math.max(1, Math.ceil(filteredReservations.length / reservationsPerPage));

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  return (
    <div className="rdv-container">
      <div className="main-content">
        <h1 className="dashboard-title">Tableau de bord administrateur</h1>

        <div className="section">
          <h3>Calendrier des collectes</h3>
          <div className="calendar-container">
            <Calendar
              localizer={localizer}
              events={collectes}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 500 }}
              selectable
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              culture="fr"
              views={["month", "week", "day"]}
              defaultView="month"
              tooltipAccessor={(event) => `${event.title} - ${event.location}`}
            />
          </div>
        </div>

        <div className="section">
          <h3>Rendez-vous des utilisateurs</h3>

          <div className="filter-container">
            <input
              type="text"
              placeholder="Filtrer par nom"
              className="filter-input"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />
            <input
              type="date"
              className="filter-date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button className="sort-btn" onClick={toggleSortOrder}>
              {sortOrder === "desc" ? "Plus récent → Moins récent" : "Moins récent → Plus récent"}
            </button>
          </div>

          <div className="table-container">
            <table className="rdv-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Titre</th>
                  <th>Date et Heure</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Localisation</th>
                  <th>Statut</th>
                  <th>Actions</th>
                  <th>Paiement</th>
                </tr>
              </thead>
              <tbody>
                {currentReservations.map((reservation, index) => (
                  <tr key={reservation._id}>
                    <td>{indexOfFirstReservation + index + 1}</td>
                    <td>{reservation.collecteTitle}</td>
                    <td>{reservation.date}</td>
                    <td>{reservation.userName}</td>
                    <td>{reservation.userEmail}</td>
                    <td>{reservation.userPhone}</td>
                    <td>{reservation.userLocation}</td>
                    <td>
                      <span className={`status-badge ${reservation.status}`}>
                        {reservation.status === "confirmed" ? "Confirmé" :
                          reservation.status === "cancelled" ? "Annulé" :
                            reservation.status === "reported" ? "Reporté" :
                              "En attente"}
                      </span>
                    </td>
                    <td className="actions">
                      {reservation.status === "pending" ? (
                        <>
                          <button
                            className="accept-btn"
                            onClick={() => updateReservationStatus(reservation._id, "accept")}
                            title="Accepter"
                          >
                            ✓
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => updateReservationStatus(reservation._id, "refuse")}
                            title="Refuser"
                          >
                            ✗
                          </button>
                          <button
                            className="report-btn"
                            onClick={() => handleEditReservation(reservation)}
                            title="Suggérer nouvelle date"
                          >
                            ✎
                          </button>
                        </>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>
                      {reservation.isPaid ? (
                        <span className="paid">P ✓</span>
                      ) : (
                        <button
                          className="mark-paid-btn"
                          onClick={() => markAsPaid(reservation._id)}
                          title="Marquer comme payé"
                        >
                          NP ✗
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              onClick={() => paginate(1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Première page"
            >
              «
            </button>
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Page précédente"
            >
              &lt;
            </button>
            <span className="pagination-info">
              Page {currentPage} sur {totalPages}
            </span>
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Page suivante"
            >
              &gt;
            </button>
            <button
              onClick={() => paginate(totalPages)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Dernière page"
            >
              »
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>{selectedCollecte ? "Modifier la collecte" : "Créer une nouvelle collecte"}</h3>
              {calendarDate && (
                <p className="selected-date">Date sélectionnée: {calendarDate.toLocaleDateString("fr-FR")}</p>
              )}

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Titre de la collecte <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Collecte ..."
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Heure <span className="required">*</span>
                  </label>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Lieu exact <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: 15 Rue de Paris"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Nombre maximum de collectes <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    value={maxCollection}
                    onChange={(e) => setMaxCollection(e.target.value)}
                    placeholder="Ex: 50"
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={ajouterCollecte}>
                  {selectedCollecte ? "Modifier" : "Créer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {isEditModalOpen && editingReservation && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Suggérer une nouvelle date</h3>
              <p>
                Réservation de {editingReservation.userName} pour{" "}
                {editingReservation.collecteTitle}
              </p>

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Date actuelle: <strong>{editingReservation.date}</strong>
                  </label>
                </div>

                <div className="form-group">
                  <label>
                    Nouvelle date <span className="required">*</span>
                  </label>
                  <input
                    type="date"
                    value={newReservationDate}
                    onChange={(e) => setNewReservationDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={saveEditedReservation}>
                  Suggérer
                </button>
              </div>
            </div>
          </div>
        )}

        {isCollecteActionModalOpen && selectedCollecte && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Actions pour la collecte</h3>
              <p><strong>{selectedCollecte.title}</strong></p>
              <p>Date: {selectedCollecte.originalDate} à {selectedCollecte.time}</p>
              <p>Lieu: {selectedCollecte.location}</p>
              <p>Max Collectes: {selectedCollecte.maxCollection}</p>

              <div className="modal-actions">
                <button className="edit-btn" onClick={editCollecte}>
                  Modifier
                </button>
                <button className="delete-btn" onClick={deleteCollecte}>
                  Supprimer
                </button>
                <button className="cancel-btn" onClick={() => setIsCollecteActionModalOpen(false)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RdvManagement;*/
/*import { useState, useEffect } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import fr from "date-fns/locale/fr";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./rdvManagement.css";
import axios from "axios";
import moment from "moment";

// Date-fns localization setup for French
const locales = {
  fr: fr,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [maxCollection, setMaxCollection] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCollecteActionModalOpen, setIsCollecteActionModalOpen] = useState(false);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [calendarDate, setCalendarDate] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("desc");
  const [editingReservation, setEditingReservation] = useState(null);
  const [newReservationDate, setNewReservationDate] = useState("");
  const reservationsPerPage = 10;

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchCollectes();
    fetchReservations();
  }, []);

  const fetchCollectes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const calendarEvents = response.data.map((collecte) => {
        const dateParts = collecte.date.split('/');
        const [day, month, year] = dateParts;
        const [hours, minutes] = collecte.time.split(":");
        const startDate = new Date(year, month - 1, day, hours, minutes);
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 2);

        return {
          id: collecte._id,
          title: collecte.title || "Collecte",
          start: startDate,
          end: endDate,
          location: collecte.location,
          time: collecte.time,
          originalDate: `${year}-${month}-${day}`,
          maxCollection: collecte.maxCollection,
          booked: collecte.booked,
        };
      });

      setCollectes(calendarEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      alert("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formattedReservations = response.data.reservations.map((res) => {
        const date = res.collection?.date
          ? moment(res.collection.date, "DD/MM/YYYY").format("YYYY-MM-DD")
          : "N/A";
        return {
          _id: res._id,
          collecteId: res.collection?._id || "N/A",
          collecteTitle: res.collection?.title || "N/A",
          date,
          time: res.collection?.time || "N/A",
          userName: res.user?.name || "N/A",
          userEmail: res.user?.email || "N/A",
          userPhone: res.user?.number || "N/A",
          userLocation: res.user?.location || "N/A",
          status: res.status || "pending",
          isPaid: res.isPaid || false,
          createdAt: res.createdAt || new Date(),
        };
      });

      setReservations(formattedReservations);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      alert("Erreur lors du chargement des réservations");
    }
  };

  const ajouterCollecte = async () => {
    if (!selectedDate || !selectedTime || !location || !title || !maxCollection) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      const newCollecte = {
        title,
        date: moment(selectedDate).format("DD/MM/YYYY"),
        time: selectedTime,
        location,
        maxCollection: parseInt(maxCollection),
      };

      let response;
      if (selectedCollecte) {
        response = await axios.put(
          `http://localhost:5001/admin/collection/${selectedCollecte.id}`,
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(
          "http://localhost:5001/admin/set-collection-dates",
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      const [year, month, day] = selectedDate.split("-");
      const [hours, minutes] = selectedTime.split(":");
      const startDate = new Date(year, month - 1, day, hours, minutes);
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + 2);

      const newCalendarEvent = {
        id: response.data._id,
        title: title,
        start: startDate,
        end: endDate,
        location: location,
        time: selectedTime,
        originalDate: selectedDate,
        maxCollection: parseInt(maxCollection),
      };

      if (selectedCollecte) {
        setCollectes(collectes.map((c) => (c.id === selectedCollecte.id ? newCalendarEvent : c)));
      } else {
        setCollectes([...collectes, newCalendarEvent]);
      }

      setSelectedDate("");
      setSelectedTime("");
      setLocation("");
      setTitle("");
      setMaxCollection("");
      setIsModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte créée/modifiée avec succès");
    } catch (error) {
      console.error("Error managing collection:", error);
      alert(`Erreur lors de la gestion de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleSelectSlot = ({ start }) => {
    const year = start.getFullYear();
    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");

    setSelectedDate(`${year}-${month}-${day}`);
    setCalendarDate(start);
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedCollecte(event);
    setIsCollecteActionModalOpen(true);
  };

  const deleteCollecte = async () => {
    if (!selectedCollecte) return;

    try {
      await axios.delete(`http://localhost:5001/admin/collection/${selectedCollecte.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCollectes(collectes.filter((collecte) => collecte.id !== selectedCollecte.id));
      setIsCollecteActionModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte supprimée avec succès");
    } catch (error) {
      console.error("Error deleting collection:", error);
      alert(`Erreur lors de la suppression de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const editCollecte = () => {
    if (!selectedCollecte) return;

    setTitle(selectedCollecte.title);
    setSelectedDate(selectedCollecte.originalDate);
    setSelectedTime(selectedCollecte.time);
    setLocation(selectedCollecte.location);
    setMaxCollection(selectedCollecte.maxCollection.toString());
    setIsCollecteActionModalOpen(false);
    setIsModalOpen(true);
  };

  const updateReservationStatus = async (reservationId, action) => {
    try {
      const response = await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations to ensure latest state
      await fetchReservations();

      alert(`Réservation ${action === "accept" ? "acceptée" : "refusée"} avec succès`);
    } catch (error) {
      console.error("Error updating reservation status:", error);
      alert(`Erreur lors de la mise à jour du statut: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const markAsPaid = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}/mark-paid`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Réservation marquée comme payée avec succès");
    } catch (error) {
      console.error("Error marking reservation as paid:", error);
      alert(`Erreur lors du marquage comme payé: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleEditReservation = (reservation) => {
    if (reservation.status !== "pending") {
      alert("Les actions ne sont disponibles que pour les réservations en attente");
      return;
    }
    setEditingReservation(reservation);
    setNewReservationDate(reservation.date.split(" ")[0]); // Extract date part
    setIsEditModalOpen(true);
  };

  const saveEditedReservation = async () => {
    if (!newReservationDate) {
      alert("Veuillez sélectionner une date");
      return;
    }

    try {
      // Fetch available collections
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Find a collection matching the new date
      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(moment(newReservationDate, "YYYY-MM-DD"), "day")
      );

      if (!matchingCollection) {
        alert("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      if (!matchingCollection._id || !/^[0-9a-fA-F]{24}$/.test(matchingCollection._id)) {
        console.error("Invalid collection ID:", matchingCollection._id);
        alert("Erreur: ID de collecte invalide");
        return;
      }

      console.log("Suggesting new collection:", {
        reservationId: editingReservation._id,
        action: "suggest",
        suggestedCollectionId: matchingCollection._id,
      });

      // Send PATCH request to suggest new collection
      await axios.patch(
        `http://localhost:5001/admin/reservations/${editingReservation._id}`,
        {
          action: "suggest",
          suggestedCollectionId: matchingCollection._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Nouvelle date suggérée avec succès");
      setIsEditModalOpen(false);
      setEditingReservation(null);
      setNewReservationDate("");
    } catch (error) {
      console.error("Error updating reservation date:", error);
      alert(`Erreur lors de la suggestion de la nouvelle date: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const sortedReservations = [...reservations].sort((a, b) => {
    const dateA = new Date(a.createdAt || `${a.date.split(" ")[0]}T${a.time}`);
    const dateB = new Date(b.createdAt || `${b.date.split(" ")[0]}T${b.time}`);
    return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
  });

  const filteredReservations = sortedReservations.filter((reservation) => {
    const nameMatch =
      !nameFilter ||
      (reservation.userName?.toLowerCase().includes(nameFilter.toLowerCase()));

    const dateMatch = !dateFilter || (reservation.date.includes(dateFilter));

    return nameMatch && dateMatch;
  });

  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = filteredReservations.slice(indexOfFirstReservation, indexOfLastReservation);
  const totalPages = Math.max(1, Math.ceil(filteredReservations.length / reservationsPerPage));

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  return (
    <div className="rdv-container">
      <div className="main-content">
        <h1 className="dashboard-title">Tableau de bord administrateur</h1>

        <div className="section">
          <h3>Calendrier des collectes</h3>
          <div className="calendar-container">
            <Calendar
              localizer={localizer}
              events={collectes}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 500 }}
              selectable
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              culture="fr"
              views={["month", "week", "day"]}
              defaultView="month"
              tooltipAccessor={(event) => `${event.title} - ${event.location}`}
            />
          </div>
        </div>

        <div className="section">
          <h3>Rendez-vous des utilisateurs</h3>

          <div className="filter-container">
            <input
              type="text"
              placeholder="Filtrer par nom"
              className="filter-input"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />
            <input
              type="date"
              className="filter-date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button className="sort-btn" onClick={toggleSortOrder}>
              {sortOrder === "desc" ? "Plus récent → Moins récent" : "Moins récent → Plus récent"}
            </button>
          </div>

          <div className="table-container">
            <table className="rdv-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Titre</th>
                  <th>Date et Heure</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Localisation</th>
                  <th>Statut</th>
                  <th>Actions</th>
                  <th>Paiement</th>
                </tr>
              </thead>
              <tbody>
                {currentReservations.map((reservation, index) => (
                  <tr key={reservation._id}>
                    <td>{indexOfFirstReservation + index + 1}</td>
                    <td>{reservation.collecteTitle}</td>
                    <td>{reservation.date}</td>
                    <td>{reservation.userName}</td>
                    <td>{reservation.userEmail}</td>
                    <td>{reservation.userPhone}</td>
                    <td>{reservation.userLocation}</td>
                    <td>
                      <span className={`status-badge ${reservation.status}`}>
                        {reservation.status === "confirmed" ? "Confirmé" :
                         reservation.status === "cancelled" ? "Annulé" :
                         reservation.status === "reported" ? "Reporté" :
                         "En attente"}
                      </span>
                    </td>
                    <td className="actions">
                      {reservation.status === "pending" ? (
                        <>
                          <button
                            className="accept-btn"
                            onClick={() => updateReservationStatus(reservation._id, "accept")}
                            title="Accepter"
                          >
                            ✓
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => updateReservationStatus(reservation._id, "refuse")}
                            title="Refuser"
                          >
                            ✗
                          </button>
                          <button
                            className="report-btn"
                            onClick={() => handleEditReservation(reservation)}
                            title="Suggérer nouvelle date"
                          >
                            ✎
                          </button>
                        </>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>
                      {reservation.isPaid ? (
                        <span className="paid">P ✓</span>
                      ) : (
                        <button
                          className="mark-paid-btn"
                          onClick={() => markAsPaid(reservation._id)}
                          title="Marquer comme payé"
                        >
                          NP ✗
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              onClick={() => paginate(1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Première page"
            >
              «
            </button>
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Page précédente"
            >
              &lt;
            </button>
            <span className="pagination-info">
              Page {currentPage} sur {totalPages}
            </span>
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Page suivante"
            >
              &gt;
            </button>
            <button
              onClick={() => paginate(totalPages)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Dernière page"
            >
              »
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>{selectedCollecte ? "Modifier la collecte" : "Créer une nouvelle collecte"}</h3>
              {calendarDate && (
                <p className="selected-date">Date sélectionnée: {calendarDate.toLocaleDateString("fr-FR")}</p>
              )}

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Titre de la collecte <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Collecte ..."
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Heure <span className="required">*</span>
                  </label>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Lieu exact <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: 15 Rue de Paris"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Nombre maximum de collectes <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    value={maxCollection}
                    onChange={(e) => setMaxCollection(e.target.value)}
                    placeholder="Ex: 50"
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={ajouterCollecte}>
                  {selectedCollecte ? "Modifier" : "Créer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {isEditModalOpen && editingReservation && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Suggérer une nouvelle date</h3>
              <p>
                Réservation de {editingReservation.userName} pour{" "}
                {editingReservation.collecteTitle}
              </p>

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Date actuelle: <strong>{editingReservation.date}</strong>
                  </label>
                </div>

                <div className="form-group">
                  <label>
                    Nouvelle date <span className="required">*</span>
                  </label>
                  <input
                    type="date"
                    value={newReservationDate}
                    onChange={(e) => setNewReservationDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={saveEditedReservation}>
                  Suggérer
                </button>
              </div>
            </div>
          </div>
        )}

        {isCollecteActionModalOpen && selectedCollecte && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h3>Actions pour la collecte</h3>
              <p><strong>{selectedCollecte.title}</strong></p>
              <p>Date: {selectedCollecte.originalDate} à {selectedCollecte.time}</p>
              <p>Lieu: {selectedCollecte.location}</p>
              <p>Max Collectes: {selectedCollecte.maxCollection}</p>

              <div className="modal-actions">
                <button className="edit-btn" onClick={editCollecte}>
                  Modifier
                </button>
                <button className="delete-btn" onClick={deleteCollecte}>
                  Supprimer
                </button>
                <button className="cancel-btn" onClick={() => setIsCollecteActionModalOpen(false)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RdvManagement;*/

import { useState, useEffect } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import format from "date-fns/format";
import parse from "date-fns/parse";
import startOfWeek from "date-fns/startOfWeek";
import getDay from "date-fns/getDay";
import fr from "date-fns/locale/fr";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./rdvManagement.css";
import axios from "axios";
import moment from "moment";

// Date-fns localization setup for French
const locales = {
  fr: fr,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [location, setLocation] = useState("");
  const [title, setTitle] = useState("");
  const [maxCollection, setMaxCollection] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCollecteActionModalOpen, setIsCollecteActionModalOpen] = useState(false);
  const [selectedCollecte, setSelectedCollecte] = useState(null);
  const [calendarDate, setCalendarDate] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [nameFilter, setNameFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortOrder, setSortOrder] = useState("desc");
  const [editingReservation, setEditingReservation] = useState(null);
  const [newReservationDate, setNewReservationDate] = useState("");
  const reservationsPerPage = 10;

  const token = localStorage.getItem("authToken");

  useEffect(() => {
    fetchCollectes();
    fetchReservations();
  }, []);

  const fetchCollectes = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const calendarEvents = response.data.map((collecte) => {
        const dateParts = collecte.date.split('/');
        const [day, month, year] = dateParts;
        const [hours, minutes] = collecte.time.split(":");
        const startDate = new Date(year, month - 1, day, hours, minutes);
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 2);

        return {
          id: collecte._id,
          title: collecte.title || "Collecte",
          start: startDate,
          end: endDate,
          location: collecte.location,
          time: collecte.time,
          originalDate: `${year}-${month}-${day}`,
          maxCollection: collecte.maxCollection,
          booked: collecte.booked,
        };
      });

      setCollectes(calendarEvents);
    } catch (error) {
      console.error("Error fetching collections:", error);
      alert("Erreur lors du chargement des collectes");
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await axios.get("http://localhost:5001/admin/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const formattedReservations = response.data.reservations.map((res) => {
        let formattedDateTime = "N/A";
        if (res.collection?.date) {
          const isDateObject = res.collection.date instanceof Date || new Date(res.collection.date).toString() !== "Invalid Date";
          const momentDate = isDateObject ? moment(res.collection.date) : moment(res.collection.date, "DD/MM/YYYY");
          if (momentDate.isValid()) {
            formattedDateTime = `${momentDate.format("DD/MM/YYYY")} ${res.collection?.time || "N/A"}`;
          }
        }

        return {
          _id: res._id,
          collecteId: res.collection?._id || "N/A",
          collecteTitle: res.collection?.title || "N/A",
          date: formattedDateTime,
          time: res.collection?.time || "N/A",
          userName: res.user?.name || "N/A",
          userEmail: res.user?.email || "N/A",
          userPhone: res.user?.number || "N/A",
          userLocation: res.user?.location || "N/A",
          status: res.status || "pending",
          isPaid: res.isPaid || false,
          createdAt: res.createdAt || new Date(),
        };
      });

      setReservations(formattedReservations);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      alert("Erreur lors du chargement des réservations");
    }
  };

  const ajouterCollecte = async () => {
    if (!selectedDate || !selectedTime || !location || !title || !maxCollection) {
      alert("Veuillez remplir tous les champs obligatoires");
      return;
    }

    try {
      const newCollecte = {
        title,
        date: moment(selectedDate).format("DD/MM/YYYY"),
        time: selectedTime,
        location,
        maxCollection: parseInt(maxCollection),
      };

      let response;
      if (selectedCollecte) {
        response = await axios.put(
          `http://localhost:5001/admin/collection/${selectedCollecte.id}`,
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        response = await axios.post(
          "http://localhost:5001/admin/set-collection-dates",
          newCollecte,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      const [year, month, day] = selectedDate.split("-");
      const [hours, minutes] = selectedTime.split(":");
      const startDate = new Date(year, month - 1, day, hours, minutes);
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + 2);

      const newCalendarEvent = {
        id: response.data._id,
        title: title,
        start: startDate,
        end: endDate,
        location: location,
        time: selectedTime,
        originalDate: selectedDate,
        maxCollection: parseInt(maxCollection),
      };

      if (selectedCollecte) {
        setCollectes(collectes.map((c) => (c.id === selectedCollecte.id ? newCalendarEvent : c)));
      } else {
        setCollectes([...collectes, newCalendarEvent]);
      }

      setSelectedDate("");
      setSelectedTime("");
      setLocation("");
      setTitle("");
      setMaxCollection("");
      setIsModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte créée/modifiée avec succès");
    } catch (error) {
      console.error("Error managing collection:", error);
      alert(`Erreur lors de la gestion de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleSelectSlot = ({ start }) => {
    const year = start.getFullYear();
    const month = String(start.getMonth() + 1).padStart(2, "0");
    const day = String(start.getDate()).padStart(2, "0");

    setSelectedDate(`${year}-${month}-${day}`);
    setCalendarDate(start);
    setIsModalOpen(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedCollecte(event);
    setIsCollecteActionModalOpen(true);
  };

  const deleteCollecte = async () => {
    if (!selectedCollecte) return;

    try {
      await axios.delete(`http://localhost:5001/admin/collection/${selectedCollecte.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCollectes(collectes.filter((collecte) => collecte.id !== selectedCollecte.id));
      setIsCollecteActionModalOpen(false);
      setSelectedCollecte(null);
      alert("Collecte supprimée avec succès");
    } catch (error) {
      console.error("Error deleting collection:", error);
      alert(`Erreur lors de la suppression de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const editCollecte = () => {
    if (!selectedCollecte) return;

    setTitle(selectedCollecte.title);
    setSelectedDate(selectedCollecte.originalDate);
    setSelectedTime(selectedCollecte.time);
    setLocation(selectedCollecte.location);
    setMaxCollection(selectedCollecte.maxCollection.toString());
    setIsCollecteActionModalOpen(false);
    setIsModalOpen(true);
  };

  const updateReservationStatus = async (reservationId, action) => {
    try {
      const response = await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations to ensure latest state
      await fetchReservations();

      alert(`Réservation ${action === "accept" ? "acceptée" : "refusée"} avec succès`);
    } catch (error) {
      console.error("Error updating reservation status:", error);
      alert(`Erreur lors de la mise à jour du statut: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const markAsPaid = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}/mark-paid`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Réservation marquée comme payée avec succès");
    } catch (error) {
      console.error("Error marking reservation as paid:", error);
      alert(`Erreur lors du marquage comme payé: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleEditReservation = (reservation) => {
    if (reservation.status !== "pending") {
      alert("Les actions ne sont disponibles que pour les réservations en attente");
      return;
    }
    setEditingReservation(reservation);
    setNewReservationDate(reservation.date.split(" ")[0]); // Extract date part
    setIsEditModalOpen(true);
  };

  const saveEditedReservation = async () => {
    if (!newReservationDate) {
      alert("Veuillez sélectionner une date");
      return;
    }

    try {
      // Fetch available collections
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Find a collection matching the new date
      const matchingCollection = response.data.find((col) =>
        moment(col.date, "DD/MM/YYYY").isSame(moment(newReservationDate, "YYYY-MM-DD"), "day")
      );

      if (!matchingCollection) {
        alert("Aucune collecte disponible pour la date sélectionnée");
        return;
      }

      if (!matchingCollection._id || !/^[0-9a-fA-F]{24}$/.test(matchingCollection._id)) {
        console.error("Invalid collection ID:", matchingCollection._id);
        alert("Erreur: ID de collecte invalide");
        return;
      }

      console.log("Suggesting new collection:", {
        reservationId: editingReservation._id,
        action: "suggest",
        suggestedCollectionId: matchingCollection._id,
      });

      // Send PATCH request to suggest new collection
      await axios.patch(
        `http://localhost:5001/admin/reservations/${editingReservation._id}`,
        {
          action: "suggest",
          suggestedCollectionId: matchingCollection._id,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh reservations
      await fetchReservations();

      alert("Nouvelle date suggérée avec succès");
      setIsEditModalOpen(false);
      setEditingReservation(null);
      setNewReservationDate("");
    } catch (error) {
      console.error("Error updating reservation date:", error);
      alert(`Erreur lors de la suggestion de la nouvelle date: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const sortedReservations = [...reservations].sort((a, b) => {
    const dateA = new Date(a.createdAt || `${a.date.split(" ")[0]}T${a.time}`);
    const dateB = new Date(b.createdAt || `${b.date.split(" ")[0]}T${b.time}`);
    return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
  });

  const filteredReservations = sortedReservations.filter((reservation) => {
    const nameMatch =
      !nameFilter ||
      (reservation.userName?.toLowerCase().includes(nameFilter.toLowerCase()));

    const dateMatch = !dateFilter || (reservation.date.includes(dateFilter));

    return nameMatch && dateMatch;
  });

  const indexOfLastReservation = currentPage * reservationsPerPage;
  const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
  const currentReservations = filteredReservations.slice(indexOfFirstReservation, indexOfLastReservation);
  const totalPages = Math.max(1, Math.ceil(filteredReservations.length / reservationsPerPage));

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  return (
    <div className="rdv-container">
      <div className="main-content">
        <h1 className="dashboard-title">Tableau de bord administrateur</h1>

        <div className="section">
          <h3>Calendrier des collectes</h3>
          <div className="calendar-container">
            <Calendar
              localizer={localizer}
              events={collectes}
              startAccessor="start"
              endAccessor="end"
              style={{ height: 500 }}
              selectable
              onSelectSlot={handleSelectSlot}
              onSelectEvent={handleSelectEvent}
              culture="fr"
              views={["month", "week", "day"]}
              defaultView="month"
              tooltipAccessor={(event) => `${event.title} - ${event.location}`}
            />
          </div>
        </div>

        <div className="section">
          <h3>Rendez-vous des utilisateurs</h3>

          <div className="filter-container">
            <input
              type="text"
              placeholder="Filtrer par nom"
              className="filter-input"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
            />
            <input
              type="date"
              className="filter-date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button className="sort-btn" onClick={toggleSortOrder}>
              {sortOrder === "desc" ? "Plus récent → Moins récent" : "Moins récent → Plus récent"}
            </button>
          </div>

          <div className="table-container">
            <table className="rdv-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Titre</th>
                  <th>Date et Heure</th>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Téléphone</th>
                  <th>Localisation</th>
                  <th>Statut</th>
                  <th>Actions</th>
                  <th>Paiement</th>
                </tr>
              </thead>
              <tbody>
                {currentReservations.map((reservation, index) => (
                  <tr key={reservation._id}>
                    <td>{indexOfFirstReservation + index + 1}</td>
                    <td>{reservation.collecteTitle}</td>
                    <td>{reservation.date}</td>
                    <td>{reservation.userName}</td>
                    <td>{reservation.userEmail}</td>
                    <td>{reservation.userPhone}</td>
                    <td>{reservation.userLocation}</td>
                    <td>
                      <span className={`status-badge ${reservation.status}`}>
                        {reservation.status === "confirmed" ? "Confirmé" :
                          reservation.status === "cancelled" ? "Annulé" :
                            reservation.status === "reported" ? "Reporté" :
                              "En attente"}
                      </span>
                    </td>
                    <td className="actions">
                      {reservation.status === "pending" ? (
                        <>
                          <button
                            className="accept-btn"
                            onClick={() => updateReservationStatus(reservation._id, "accept")}
                            title="Accepter"
                          >
                            ✓
                          </button>
                          <button
                            className="reject-btn"
                            onClick={() => updateReservationStatus(reservation._id, "refuse")}
                            title="Refuser"
                          >
                            ✗
                          </button>
                          <button
                            className="report-btn"
                            onClick={() => handleEditReservation(reservation)}
                            title="Suggérer nouvelle date"
                          >
                            ✎
                          </button>
                        </>
                      ) : (
                        <span>-</span>
                      )}
                    </td>
                    <td>
                      {reservation.isPaid ? (
                        <span className="paid">P ✓</span>
                      ) : (
                        <button
                          className="mark-paid-btn"
                          onClick={() => markAsPaid(reservation._id)}
                          title="Marquer comme payé"
                        >
                          NP ✗
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <button
              onClick={() => paginate(1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Première page"
            >
              «
            </button>
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`pagination-btn ${currentPage === 1 ? "disabled" : ""}`}
              aria-label="Page précédente"
            >
              &lt;
            </button>
            <span className="pagination-info">
              Page {currentPage} sur {totalPages}
            </span>
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Page suivante"
            >
              &gt;
            </button>
            <button
              onClick={() => paginate(totalPages)}
              disabled={currentPage === totalPages}
              className={`pagination-btn ${currentPage === totalPages ? "disabled" : ""}`}
              aria-label="Dernière page"
            >
              »
            </button>
          </div>
        </div>

        {isModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>{selectedCollecte ? "Modifier la collecte" : "Créer une nouvelle collecte"}</h3>
              {calendarDate && (
                <p className="selected-date">Date sélectionnée: {calendarDate.toLocaleDateString("fr-FR")}</p>
              )}

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Titre de la collecte <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Collecte ..."
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Heure <span className="required">*</span>
                  </label>
                  <input
                    type="time"
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Lieu exact <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: 15 Rue de Paris"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Nombre maximum de collectes <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    value={maxCollection}
                    onChange={(e) => setMaxCollection(e.target.value)}
                    placeholder="Ex: 50"
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={ajouterCollecte}>
                  {selectedCollecte ? "Modifier" : "Créer"}
                </button>
              </div>
            </div>
          </div>
        )}

        {isEditModalOpen && editingReservation && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Suggérer une nouvelle date</h3>
              <p>
                Réservation de {editingReservation.userName} pour{" "}
                {editingReservation.collecteTitle}
              </p>

              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Date actuelle: <strong>{editingReservation.date}</strong>
                  </label>
                </div>

                <div className="form-group">
                  <label>
                    Nouvelle date <span className="required">*</span>
                  </label>
                  <input
                    type="date"
                    value={newReservationDate}
                    onChange={(e) => setNewReservationDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="cancel-btn" onClick={() => setIsEditModalOpen(false)}>
                  Annuler
                </button>
                <button className="confirm-btn" onClick={saveEditedReservation}>
                  Suggérer
                </button>
              </div>
            </div>
          </div>
        )}

        {isCollecteActionModalOpen && selectedCollecte && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Actions pour la collecte</h3>
              <p><strong>{selectedCollecte.title}</strong></p>
              <p>Date: {selectedCollecte.originalDate} à {selectedCollecte.time}</p>
              <p>Lieu: {selectedCollecte.location}</p>
              <p>Max Collectes: {selectedCollecte.maxCollection}</p>

              <div className="modal-actions">
                <button className="edit-btn" onClick={editCollecte}>
                  Modifier
                </button>
                <button className="delete-btn" onClick={deleteCollecte}>
                  Supprimer
                </button>
                <button className="cancel-btn" onClick={() => setIsCollecteActionModalOpen(false)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RdvManagement;