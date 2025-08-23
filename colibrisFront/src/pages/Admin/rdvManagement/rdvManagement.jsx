import { useState, useEffect, useRef, useMemo } from "react";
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
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { batchGeocodeAddresses, geocodeAddress, generateGoogleMapsLink } from "../geocodeUtils";
import { MapPin, RefreshCw, Edit2 } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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

const SortableItem = ({ id, index, userName, location }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    userSelect: "none",
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`location-item ${isDragging ? "dragging" : ""}`}
    >
      <span>{index + 1}. {userName || "Utilisateur sans nom"} - {location}</span>
      <span className="drag-handle" {...attributes} {...listeners}>
        ☰
      </span>
    </li>
  );
};

const RdvManagement = () => {
  const [collectes, setCollectes] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [timeInterval1, setTimeInterval1] = useState("");
  const [timeInterval2, setTimeInterval2] = useState("");
  const [title, setTitle] = useState("");
  const [maxCollection, setMaxCollection] = useState("");
  const [prix, setPrix] = useState("");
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
  const [newCollectionType, setNewCollectionType] = useState("");
  const [newCollectionTypeOther, setNewCollectionTypeOther] = useState("");
  const [newEstimatedVolume, setNewEstimatedVolume] = useState("");
  const [newEstimatedVolumeOther, setNewEstimatedVolumeOther] = useState("");
  const [activeTable, setActiveTable] = useState("confirmed");
  const [confirmedDateFilter, setConfirmedDateFilter] = useState("");
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [routeLocations, setRouteLocations] = useState([]);
  const [orderedLocations, setOrderedLocations] = useState([]);
  const [geocodingProgress, setGeocodingProgress] = useState({});
  const [isAddressEditModalOpen, setIsAddressEditModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [newAddress, setNewAddress] = useState("");
  const [correctedAddresses, setCorrectedAddresses] = useState({});
  const [showDeleteCollecteDialog, setShowDeleteCollecteDialog] = useState(false);
  const [showUpdateStatusDialog, setShowUpdateStatusDialog] = useState(null);
  const [showRespondSuggestionDialog, setShowRespondSuggestionDialog] = useState(null);
  const [showMarkPaidDialog, setShowMarkPaidDialog] = useState(null);
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const routingControlRef = useRef(null);
  const reservationsPerPage = 10;

  const token = localStorage.getItem("authToken");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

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
        const startHour = collecte.time[0] ? collecte.time[0].split('-')[0].replace('h', '') : '0';
        const startDate = new Date(year, month - 1, day, parseInt(startHour), 0);
        const endDate = new Date(startDate);
        endDate.setHours(endDate.getHours() + 2);

        return {
          id: String(collecte._id),
          title: collecte.title,
          start: startDate,
          end: endDate,
          time: collecte.time,
          originalDate: `${year}-${month}-${day}`,
          maxCollection: collecte.maxCollection,
          prix: collecte.prix,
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
        // Split phone numbers
        const phone1 = Array.isArray(res.user?.number) && res.user?.number[0] ? res.user?.number[0] : 'N/A';
        const phone2 = Array.isArray(res.user?.number) && res.user?.number[1] ? res.user?.number[1] : 'N/A';

        let formattedDateTime = "";
        if (res.collection?.date) {
          const isDateObject = res.collection.date instanceof Date || new Date(res.collection.date).toString() !== "Invalid Date";
          const momentDate = isDateObject ? moment(res.collection.date) : moment(res.collection.date, "DD/MM/YYYY");
          if (momentDate.isValid()) {
            formattedDateTime = `${momentDate.format("DD/MM/YYYY")} ${res.selectedTime || res.collection?.time[0] || ""}`;
          }
        }

        if (!res._id) {
          console.warn("Reservation missing _id:", res);
        }

        const address = correctedAddresses[res._id] || res.tempLocation || res.user?.location || 'N/A';
        const googleMapsUrl = res.lat && res.lng
          ? `https://www.google.com/maps?q=${res.lat},${res.lng}`
          : "Inconnu";

        return {
          _id: res._id ? String(res._id) : `temp-${Math.random().toString(36).substr(2, 9)}`,
          collecteId: res.collection?._id || '',
          collecteTitle: res.collection?.title || '',
          date: formattedDateTime,
          time: res.selectedTime || res.collection?.time[0] || '',
          userName: res.user?.name || res.name || res.user?.email || 'Utilisateur sans nom',
          userEmail: res.user?.email || res.email || '',
          userPhone1: phone1,
          userPhone2: phone2,
          userTempPhone: res.tempPhone || 'Aucun numéro',
          userLocation: address,
          googleMapsUrl: googleMapsUrl,
          lat: res.lat || null,
          lng: res.lng || null,
          status: res.status || 'pending',
          isPaid: res.isPaid || false,
          usedFreeCollecte: res.usedFreeCollecte || false,
          createdAt: res.createdAt || new Date(),
          collectionType: res.collectionType || 'N/A',
          collectionTypeOther: res.collectionTypeOther || '',
          estimatedVolume: res.estimatedVolume || 'N/A',
          estimatedVolumeOther: res.estimatedVolumeOther || '',
          suggestedCollectionId: res.suggestedCollection?._id || '',
          suggestedCollectionTitle: res.suggestedCollection?.title || '',
          suggestedCollectionDate: res.suggestedCollection?.date
            ? moment(res.suggestedCollection.date).format("DD/MM/YYYY")
            : '',
          suggestedCollectionTime: res.suggestedCollection?.time?.[0] || '',
        };
      });

      setReservations(formattedReservations);
    } catch (error) {
      console.error("Error fetching reservations:", error);
      alert("Erreur lors du chargement des réservations");
    }
  };

  const retryLink = async (address) => {
    setGeocodingProgress(prev => ({ ...prev, [address]: false }));
    const linkResult = generateGoogleMapsLink(address, true);
    setReservations(prev =>
      prev.map(res =>
        (res.userLocation === address || res.tempLocation === address)
          ? { ...res, googleMapsUrl: linkResult.googleMapsUrl, userLocation: linkResult.formattedAddress }
          : res
      )
    );
    setGeocodingProgress(prev => ({ ...prev, [address]: true }));
  };

  const openAddressEditModal = (reservation) => {
    setEditingAddress(reservation);
    setNewAddress(reservation.userLocation);
    setIsAddressEditModalOpen(true);
  };

  const saveEditedAddress = async () => {
    if (!newAddress || newAddress.trim() === "") {
      alert("L'adresse ne peut pas être vide");
      return;
    }

    setCorrectedAddresses(prev => ({
      ...prev,
      [editingAddress._id]: newAddress,
    }));

    const linkResult = generateGoogleMapsLink(newAddress, true);
    setReservations(prev =>
      prev.map(res =>
        res._id === editingAddress._id
          ? { ...res, userLocation: linkResult.formattedAddress, googleMapsUrl: linkResult.googleMapsUrl }
          : res
      )
    );

    setIsAddressEditModalOpen(false);
    setNewAddress("");
    setEditingAddress(null);

    // Optionally sync with backend
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${editingAddress._id}`,
        { tempLocation: newAddress },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(`Updated address for reservation ${editingAddress._id} on backend`);
    } catch (error) {
      console.error("Error updating address on backend:", error);
      alert("Adresse mise à jour localement, mais échec de la synchronisation avec le serveur");
    }
  };

  const ajouterCollecte = async () => {
    if (!selectedDate || !timeInterval1 || !timeInterval2 || !title || !maxCollection || !prix) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    const timeRegex = /^\d{1,2}h-\d{1,2}h$/;
    if (!timeRegex.test(timeInterval1) || !timeRegex.test(timeInterval2)) {
      toast.error("Les intervalles horaires doivent être au format 'Xh-Yh' (ex: 8h-10h)");
      return;
    }

    if (isNaN(prix) || parseFloat(prix) <= 0) {
      toast.error("Le prix doit être un nombre positif");
      return;
    }

    try {
      const newCollecte = {
        title,
        date: moment(selectedDate).format("DD/MM/YYYY"),
        time: [timeInterval1, timeInterval2],
        maxCollection: parseInt(maxCollection),
        prix: parseFloat(prix),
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
      const startHour = timeInterval1.split('-')[0].replace('h', '');
      const startDate = new Date(year, month - 1, day, parseInt(startHour), 0);
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + 2);

      const newCalendarEvent = {
        id: String(response.data._id),
        title: title,
        start: startDate,
        end: endDate,
        time: [timeInterval1, timeInterval2],
        originalDate: selectedDate,
        maxCollection: parseInt(maxCollection),
        prix: parseFloat(prix),
      };

      if (selectedCollecte) {
        setCollectes(collectes.map((c) => (c.id === selectedCollecte.id ? newCalendarEvent : c)));
      } else {
        setCollectes([...collectes, newCalendarEvent]);
      }

      setSelectedDate("");
      setTimeInterval1("");
      setTimeInterval2("");
      setTitle("");
      setMaxCollection("");
      setPrix("");
      setIsModalOpen(false);
      setSelectedCollecte(null);
      toast.success("Collecte créée/modifiée avec succès");
    } catch (error) {
      console.error("Error managing collection:", error);
      toast.error(`Erreur lors de la gestion de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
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
      setShowDeleteCollecteDialog(false);
      toast.success("Collecte supprimée avec succès");
    } catch (error) {
      console.error("Error deleting collection:", error);
      toast.error(`Erreur lors de la suppression de la collecte: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const editCollecte = () => {
    if (!selectedCollecte) return;

    setTitle(selectedCollecte.title);
    setSelectedDate(selectedCollecte.originalDate);
    setTimeInterval1(selectedCollecte.time[0] || "");
    setTimeInterval2(selectedCollecte.time[1] || "");
    setMaxCollection(selectedCollecte.maxCollection.toString());
    setPrix(selectedCollecte.prix.toString());
    setIsCollecteActionModalOpen(false);
    setIsModalOpen(true);
  };

  const updateReservationStatus = async (reservationId, action) => {
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();
      setShowUpdateStatusDialog(null);
      toast.success(`Réservation ${action === "accept" ? "acceptée" : "refusée"} avec succès`);
    } catch (error) {
      console.error("Error updating reservation status:", error);
      toast.error(`Erreur lors de la mise à jour du statut: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleRespondToSuggestion = async (reservationId, decision) => {
    try {
      await axios.post(
        `http://localhost:5001/admin/reservations/${reservationId}/respond`,
        { decision, selectedTime: reservations.find(r => r._id === reservationId)?.suggestedCollectionTime || '' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();
      setShowRespondSuggestionDialog(null);
      toast.success(`Suggestion ${decision === "accept" ? "acceptée" : "refusée"} avec succès`);
    } catch (error) {
      console.error("Error responding to suggestion:", error);
      toast.error(`Erreur lors de la réponse à la suggestion: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const markAsPaid = async (reservationId) => {
    try {
      await axios.patch(
        `http://localhost:5001/admin/reservations/${reservationId}/mark-paid`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();
      setShowMarkPaidDialog(null);
      toast.success("Réservation marquée comme payée avec succès");
    } catch (error) {
      console.error("Error marking reservation as paid:", error);
      toast.error(`Erreur lors du marquage comme payé: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleEditReservation = (reservation) => {
    if (!["pending", "reported"].includes(reservation.status)) {
      alert("Les actions ne sont disponibles que pour les réservations en attente ou reportées");
      return;
    }
    setEditingReservation(reservation);
    setNewReservationDate(reservation.date.split(" ")[0]);
    setNewCollectionType(reservation.collectionType || "");
    setNewCollectionTypeOther(reservation.collectionTypeOther || "");
    setNewEstimatedVolume(reservation.estimatedVolume || "");
    setNewEstimatedVolumeOther(reservation.estimatedVolumeOther || "");
    setIsEditModalOpen(true);
  };

  const saveEditedReservation = async () => {
    if (!newReservationDate) {
      alert("Veuillez sélectionner une date");
      return;
    }

    try {
      const response = await axios.get("http://localhost:5001/admin/available-collections", {
        headers: { Authorization: `Bearer ${token}` },
      });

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

      await axios.patch(
        `http://localhost:5001/admin/reservations/${editingReservation._id}`,
        {
          action: "suggest",
          suggestedCollectionId: matchingCollection._id,
          collectionType: newCollectionType || null,
          collectionTypeOther: newCollectionType === "Autre" ? newCollectionTypeOther : null,
          estimatedVolume: newEstimatedVolume || null,
          estimatedVolumeOther: newEstimatedVolume === "Autre" ? newEstimatedVolumeOther : null,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await fetchReservations();
      alert("Nouvelle date et informations suggérées avec succès");
      setIsEditModalOpen(false);
      setEditingReservation(null);
      setNewReservationDate("");
      setNewCollectionType("");
      setNewCollectionTypeOther("");
      setNewEstimatedVolume("");
      setNewEstimatedVolumeOther("");
    } catch (error) {
      console.error("Error updating reservation:", error);
      alert(`Erreur lors de la suggestion des modifications: ${error.response?.data?.msg || "Erreur serveur"}`);
    }
  };

  const handleGenerateRoute = () => {
    if (!confirmedDateFilter) {
      alert("Veuillez sélectionner une date pour générer le chemin");
      return;
    }

    const formattedFilterDate = moment(confirmedDateFilter).format("DD/MM/YYYY");
    const locations = confirmedReservations.filter(
      (res) => res.date.includes(formattedFilterDate) && (res.userLocation || res.tempLocation)
    );

    if (locations.length === 0) {
      alert("Aucune réservation confirmée avec localisation pour cette date");
      return;
    }

    setRouteLocations(locations);
    setOrderedLocations(locations);
    setIsRouteModalOpen(true);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setOrderedLocations((prev) => {
      const oldIndex = prev.findIndex((loc) => loc._id === active.id);
      const newIndex = prev.findIndex((loc) => loc._id === over.id);
      const newLocations = [...prev];
      const [movedItem] = newLocations.splice(oldIndex, 1);
      newLocations.splice(newIndex, 0, movedItem);
      return newLocations;
    });
  };

  const generateCSV = async () => {
    const headers = [
      "#",
      "Titre",
      "Date et Heure",
      "Nom Prénom",
      "Email",
      "Téléphone",
      "Téléphone Temporaire",
      "Localisation",
      "Coordonnées",
      "Google Maps Link",
      "Statut",
      "Paiement",
      "Payé avec",
      "Type de collecte",
      "Volume estimé",
    ];

    const rows = orderedLocations.map((loc, index) => [
      index + 1,
      loc.collecteTitle || 'N/A',
      loc.date || 'N/A',
      loc.userName || 'Utilisateur sans nom',
      loc.userEmail || 'N/A',
      loc.userPhone || 'N/A',
      loc.userTempPhone || 'N/A',
      loc.userLocation || 'N/A',
      loc.lat && loc.lng ? `${loc.lat},${loc.lng}` : 'N/A',
      loc.googleMapsUrl || 'Inconnu',
      loc.status === 'confirmed' ? 'Confirmé' : loc.status === 'reported' ? 'Reporté' : loc.status === 'cancelled' ? 'Annulé' : 'En attente',
      loc.isPaid ? 'Payé' : 'Non payé',
      loc.usedFreeCollecte ? 'Gratuit' : 'Argent',
      loc.collectionType
        ? loc.collectionType + (loc.collectionTypeOther ? `: ${loc.collectionTypeOther}` : '')
        : 'N/A',
      loc.estimatedVolume
        ? loc.estimatedVolume + (loc.estimatedVolumeOther ? `: ${loc.estimatedVolumeOther}` : '')
        : 'N/A',
    ].map(field => {
      const str = (field || '').toString();
      return `"${str.replace(/"/g, '""').replace(/\n/g, ' ')}"`;
    }).join(','));

    const csvContent = `\uFEFF${[headers.join(','), ...rows].join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reservations_${confirmedDateFilter || 'all'}.csv`;
    link.click();
    URL.revokeObjectURL(url);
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
    const dateMatch =
      !dateFilter || (reservation.date.includes(dateFilter));
    return nameMatch && dateMatch;
  });

  const confirmedReservations = filteredReservations
    .filter((res) => res.status === "confirmed")
    .filter((res) =>
      confirmedDateFilter
        ? res.date.includes(moment(confirmedDateFilter).format("DD/MM/YYYY"))
        : true
    );

  const pendingReservations = filteredReservations.filter((res) => ["pending", "reported"].includes(res.status));
  const cancelledReservations = filteredReservations.filter((res) => res.status === "cancelled");

  const getCurrentReservations = () => {
    let reservationsToShow = [];
    if (activeTable === "confirmed") {
      reservationsToShow = confirmedReservations;
    } else if (activeTable === "pending") {
      reservationsToShow = pendingReservations;
    } else if (activeTable === "cancelled") {
      reservationsToShow = cancelledReservations;
    }

    const indexOfLastReservation = currentPage * reservationsPerPage;
    const indexOfFirstReservation = indexOfLastReservation - reservationsPerPage;
    return reservationsToShow.slice(indexOfFirstReservation, indexOfLastReservation);
  };

  const totalPages = Math.max(1, Math.ceil(
    (activeTable === "confirmed" ? confirmedReservations.length :
      activeTable === "pending" ? pendingReservations.length :
        cancelledReservations.length) / reservationsPerPage
  ));

  const paginate = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === "desc" ? "asc" : "desc");
  };

  const memoizedLocationList = useMemo(() => (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={orderedLocations.map(loc => loc._id)} strategy={verticalListSortingStrategy}>
        <ul className="location-list">
          {orderedLocations.map((loc, index) => (
            <SortableItem
              key={loc._id}
              id={loc._id}
              index={index}
              userName={loc.userName}
              location={loc.userLocation}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  ), [orderedLocations, sensors]);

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
              tooltipAccessor={(event) => `${event.title} - ${event.time.join(', ')} - Prix: ${event.prix} TND`}
            />
          </div>
        </div>

        <div className="section">
          <h3>Rendez-vous des utilisateurs</h3>

          <div className="table-switcher">
            <button
              className={`table-switch-btn ${activeTable === "confirmed" ? "active" : ""}`}
              onClick={() => { setActiveTable("confirmed"); setCurrentPage(1); }}
            >
              Confirmé
            </button>
            <button
              className={`table-switch-btn ${activeTable === "pending" ? "active" : ""}`}
              onClick={() => { setActiveTable("pending"); setCurrentPage(1); }}
            >
              En attente / Reporté
            </button>
            <button
              className={`table-switch-btn ${activeTable === "cancelled" ? "active" : ""}`}
              onClick={() => { setActiveTable("cancelled"); setCurrentPage(1); }}
            >
              Annulé
            </button>
          </div>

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
            {activeTable === "confirmed" && (
              <>
                <input
                  type="date"
                  className="filter-date"
                  value={confirmedDateFilter}
                  onChange={(e) => setConfirmedDateFilter(e.target.value)}
                  placeholder="Filtrer par date de collecte"
                />
                <button
                  className="generate-route-btn"
                  onClick={handleGenerateRoute}
                >
                  Générer chemin
                </button>
              </>
            )}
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
                  <th>Téléphone 1</th>
                  <th>Téléphone 2</th>
                  <th>Téléphone Temporaire</th>
                  <th>Localisation</th>
                  <th>Lien Google Maps</th>
                  <th>Type de collecte</th>
                  <th>Volume estimé</th>
                  <th>Statut</th>
                  {activeTable === "pending" && <th>Actions</th>}
                  <th>Paiement</th>
                  <th>Payé avec</th>
                </tr>
              </thead>
              <tbody>
                {getCurrentReservations().map((reservation, index) => (
                  <tr key={reservation._id}>
                    <td>{(currentPage - 1) * reservationsPerPage + index + 1}</td>
                    <td>{reservation.status === "reported" ? reservation.suggestedCollectionTitle :
                      reservation.collecteTitle}</td>
                    <td>
                      {reservation.status === "reported"
                        ? `${reservation.suggestedCollectionDate} ${reservation.suggestedCollectionTime}`
                        : reservation.date}
                    </td>
                    <td>{reservation.userName}</td>
                    <td>{reservation.userEmail}</td>
                    <td>{reservation.userPhone1}</td>
                    <td>{reservation.userPhone2}</td>
                    <td>{reservation.userTempPhone}</td>
                    <td>{reservation.userLocation}</td>
                    <td>
                      {reservation.lat && reservation.lng ? (
                        <a
                          href={`https://www.google.com/maps?q=${reservation.lat},${reservation.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="maps-button"
                        >
                          <MapPin size={16} className="maps-icon" />
                        </a>
                      ) : (
                        <span>Coordonnées manquantes</span>
                      )}
                    </td>
                    <td>{reservation.collectionType}{reservation.collectionTypeOther ? `: ${reservation.collectionTypeOther}` : ''}</td>
                    <td>{reservation.estimatedVolume}{reservation.estimatedVolumeOther ? `: ${reservation.estimatedVolumeOther}` : ''}</td>
                    <td>
                      <span className={`status-badge ${reservation.status}`}>
                        {reservation.status === "confirmed" ? "Confirmé" :
                          reservation.status === "cancelled" ? "Annulé" :
                            reservation.status === "reported" ? "Reporté" :
                              "En attente"}
                      </span>
                    </td>
                    {activeTable === "pending" && (
                      <td className="actions">
                        {reservation.status === "pending" ? (
                          <>
                            <button
                              className="accept-btn"
                              onClick={() => setShowUpdateStatusDialog({ id: reservation._id, action: "accept" })}
                              title="Accepter"
                            >
                              ✓
                            </button>
                            <button
                              className="reject-btn"
                              onClick={() => setShowUpdateStatusDialog({ id: reservation._id, action: "refuse" })}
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
                        ) : reservation.status === "reported" ? (
                          <>
                            <button
                              className="accept-btn"
                              onClick={() => setShowRespondSuggestionDialog({ id: reservation._id, decision: "accept" })}
                              title="Accepter la suggestion"
                            >
                              ✓
                            </button>
                            <button
                              className="reject-btn"
                              onClick={() => setShowRespondSuggestionDialog({ id: reservation._id, decision: "refuse" })}
                              title="Refuser la suggestion"
                            >
                              ✗
                            </button>
                          </>
                        ) : (
                          <span>-</span>
                        )}
                      </td>
                    )}
                    <td>
                      {reservation.isPaid ? (
                        <span className="paid">P ✓</span>
                      ) : (
                        <button
                          className="mark-paid-btn"
                          onClick={() => setShowMarkPaidDialog(reservation._id)}
                          title="Marquer comme payé"
                        >
                          NP ✗
                        </button>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge ${reservation.usedFreeCollecte ? "free" : "money"}`}>
                        {reservation.usedFreeCollecte ? "Gratuit" : "Argent"}
                      </span>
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
              ‹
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
              ›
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
                    Intervalle horaire 1 <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={timeInterval1}
                    onChange={(e) => setTimeInterval1(e.target.value)}
                    placeholder="Ex: 8h-10h"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Intervalle horaire 2 <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={timeInterval2}
                    onChange={(e) => setTimeInterval2(e.target.value)}
                    placeholder="Ex: 14h-16h"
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

                <div className="form-group">
                  <label>
                    Prix (TND) <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={prix}
                    onChange={(e) => setPrix(e.target.value)}
                    placeholder="Ex: 10.50"
                    required
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="cancel-btn"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedDate("");
                    setTimeInterval1("");
                    setTimeInterval2("");
                    setTitle("");
                    setMaxCollection("");
                    setPrix("");
                    setSelectedCollecte(null);
                  }}
                >
                  Annuler
                </button>
                <button
                  className="confirm-btn"
                  onClick={ajouterCollecte}
                >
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
              {editingReservation.status === "reported" && (
                <div className="suggested-collection-info">
                  <p><strong>Collecte suggérée :</strong></p>
                  <p>Titre: {editingReservation.suggestedCollectionTitle || 'N/A'}</p>
                  <p>Date: {editingReservation.suggestedCollectionDate || 'N/A'}</p>
                  <p>Heure: {editingReservation.suggestedCollectionTime || 'N/A'}</p>
                </div>
              )}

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

                <div className="form-group">
                  <label>
                    Type de collecte <span className="required">*</span>
                  </label>
                  <select
                    value={newCollectionType}
                    onChange={(e) => setNewCollectionType(e.target.value)}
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
                  {newCollectionType === "Autre" && (
                    <input
                      type="text"
                      value={newCollectionTypeOther}
                      onChange={(e) => setNewCollectionTypeOther(e.target.value)}
                      placeholder="Préciser le type"
                      className="sub-input"
                    />
                  )}
                </div>

                <div className="form-group">
                  <label>
                    Volume estimé <span className="required">*</span>
                  </label>
                  <select
                    value={newEstimatedVolume}
                    onChange={(e) => setNewEstimatedVolume(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner...</option>
                    <option value="Un sac (20-30L)">Un sac (20-30L)</option>
                    <option value="Carton (30-50L)">Carton (30-50L)</option>
                    <option value="Plusieurs sacs">Plusieurs sacs</option>
                    <option value="Autre">Autre</option>
                  </select>
                  {newEstimatedVolume === "Autre" && (
                    <input
                      type="text"
                      value={newEstimatedVolumeOther}
                      onChange={(e) => setNewEstimatedVolumeOther(e.target.value)}
                      placeholder="Préciser le volume"
                      className="sub-input"
                    />
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  className="cancel-btn"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setNewReservationDate("");
                    setNewCollectionType("");
                    setNewCollectionTypeOther("");
                    setNewEstimatedVolume("");
                    setNewEstimatedVolumeOther("");
                  }}
                >
                  Annuler
                </button>
                <button
                  className="confirm-btn"
                  onClick={saveEditedReservation}
                >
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
              <p>Date: {selectedCollecte.originalDate}</p>
              <p>Intervalles horaires: {selectedCollecte.time.join(', ')}</p>
              <p>Max Collectes: {selectedCollecte.maxCollection}</p>
              <p>Prix: {selectedCollecte.prix} TND</p>

              <div className="modal-actions">
                <button
                  className="edit-btn"
                  onClick={editCollecte}
                >
                  Modifier
                </button>
                <button
                  className="delete-btn"
                  onClick={() => setShowDeleteCollecteDialog(true)}
                >
                  Supprimer
                </button>
                <button
                  className="cancel-btn"
                  onClick={() => setIsCollecteActionModalOpen(false)}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {isAddressEditModalOpen && editingAddress && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Modifier l'adresse</h3>
              <p>Réservation de {editingAddress.userName}</p>
              <div className="modal-form">
                <div className="form-group">
                  <label>
                    Adresse actuelle: <strong>{editingAddress.userLocation}</strong>
                  </label>
                </div>
                <div className="form-group">
                  <label>
                    Nouvelle adresse <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="Entrez la nouvelle adresse"
                    required
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  className="cancel-btn"
                  onClick={() => {
                    setIsAddressEditModalOpen(false);
                    setNewAddress("");
                    setEditingAddress(null);
                  }}
                >
                  Annuler
                </button>
                <button
                  className="confirm-btn"
                  onClick={saveEditedAddress}
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        )}

        {isRouteModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content-route">
              <h3>Générer le chemin optimal</h3>
              <div className="route-modal-content">
                <div className="map-container">
                  <p>Choisissez un point de départ sur la carte pour générer le chemin.</p>
                  <div ref={mapRef} className="leaflet-container"></div>
                  <RouteMapInitializer
                    mapRef={mapRef}
                    mapInstanceRef={mapInstanceRef}
                    markerRef={markerRef}
                    routingControlRef={routingControlRef}
                    locations={orderedLocations}
                  />
                </div>
                <div className="locations-container">
                  <h4>Liste des emplacements</h4>
                  {memoizedLocationList}
                  <div className="modal-actions">
                    <button className="generate-csv-btn" onClick={generateCSV}>
                      Générer CSV
                    </button>
                    <button
                      className="cancel-btn"
                      onClick={() => {
                        setIsRouteModalOpen(false);
                        setOrderedLocations([]);
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.remove();
                          mapInstanceRef.current = null;
                          markerRef.current = null;
                          routingControlRef.current = null;
                        }
                      }}
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add ToastContainer */}
        <ToastContainer position="top-right" autoClose={3000} />

        {/* Delete Collecte Dialog */}
        {showDeleteCollecteDialog && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Confirmer la suppression</h3>
              <p>Êtes-vous sûr de vouloir supprimer cette collecte ?</p>
              <div className="modal-actions">
                <button className="delete-btn" onClick={deleteCollecte}>
                  Supprimer
                </button>
                <button className="cancel-btn" onClick={() => setShowDeleteCollecteDialog(false)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Status Dialog */}
        {showUpdateStatusDialog && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Confirmer le changement de statut</h3>
              <p>
                Êtes-vous sûr de vouloir {showUpdateStatusDialog.action === "accept" ? "accepter" : "refuser"} cette réservation ?
              </p>
              <div className="modal-actions">
                <button
                  className={showUpdateStatusDialog.action === "accept" ? "confirm-btn" : "delete-btn"}
                  onClick={() => updateReservationStatus(showUpdateStatusDialog.id, showUpdateStatusDialog.action)}
                >
                  Confirmer
                </button>
                <button className="cancel-btn" onClick={() => setShowUpdateStatusDialog(null)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Respond to Suggestion Dialog */}
        {showRespondSuggestionDialog && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Confirmer la réponse</h3>
              <p>
                Êtes-vous sûr de vouloir {showRespondSuggestionDialog.decision === "accept" ? "accepter" : "refuser"} cette suggestion ?
              </p>
              <div className="modal-actions">
                <button
                  className={showRespondSuggestionDialog.decision === "accept" ? "confirm-btn" : "delete-btn"}
                  onClick={() => handleRespondToSuggestion(showRespondSuggestionDialog.id, showRespondSuggestionDialog.decision)}
                >
                  Confirmer
                </button>
                <button className="cancel-btn" onClick={() => setShowRespondSuggestionDialog(null)}>
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mark as Paid Dialog */}
        {showMarkPaidDialog && (
          <div className="modal-overlay">
            <div className="modal-content-rdv-management">
              <h3>Confirmer le paiement</h3>
              <p>Êtes-vous sûr de vouloir marquer cette réservation comme payée ?</p>
              <div className="modal-actions">
                <button className="confirm-btn" onClick={() => markAsPaid(showMarkPaidDialog)}>
                  Confirmer
                </button>
                <button className="cancel-btn" onClick={() => setShowMarkPaidDialog(null)}>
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

function RouteMapInitializer({ mapRef, mapInstanceRef, markerRef, routingControlRef, locations }) {
  useEffect(() => {
    if (!mapRef.current) return;

    Promise.all([
      import("leaflet"),
      import("leaflet-routing-machine")
    ]).then(([LModule]) => {
      const L = LModule.default || LModule;

      if (!L.Routing) {
        console.error("L.Routing is undefined. Leaflet module structure:", L);
        alert("Erreur: Impossible de charger le module de routage. Vérifiez l'installation de leaflet-routing-machine.");
        return;
      }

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

      const updateRoute = async () => {
        if (!locations.length) return;

        const waypoints = [];
        for (const loc of locations) {
          const geocodeResult = await geocodeAddress(loc.userLocation);
          if (geocodeResult.lat && geocodeResult.lng) {
            waypoints.push({
              latLng: L.latLng(geocodeResult.lat, geocodeResult.lng),
              name: loc.userName,
            });
          } else {
            console.warn(`No geocoding results for location: ${loc.userLocation}`);
          }
        }

        if (waypoints.length > 0) {
          if (routingControlRef.current) {
            mapInstanceRef.current.removeControl(routingControlRef.current);
          }

          routingControlRef.current = L.Routing.control({
            waypoints,
            routeWhileDragging: true,
            showAlternatives: true,
            lineOptions: {
              styles: [{ color: "#1890ff", weight: 4 }],
            },
            createMarker: (i, waypoint, n) => L.marker(waypoint.latLng, {
              icon: L.icon({
                iconUrl: i === 0
                  ? "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png"
                  : "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png",
                iconSize: i === 0 ? [25, 41] : [20, 32],
                iconAnchor: i === 0 ? [12, 41] : [10, 32],
              }),
            }),
          }).addTo(mapInstanceRef.current);

          mapInstanceRef.current.fitBounds(
            L.latLngBounds(waypoints.map((wp) => wp.latLng))
          );
        }
      };

      mapInstanceRef.current.on("click", async (e) => {
        const { lat, lng } = e.latlng;

        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        } else {
          markerRef.current = L.marker([lat, lng], {
            icon: L.icon({
              iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
              iconSize: [25, 41],
              iconAnchor: [12, 41],
            }),
          }).addTo(mapInstanceRef.current);
        }

        const waypoints = [{ latLng: L.latLng(lat, lng), name: "Point de départ" }];
        for (const loc of locations) {
          const geocodeResult = await geocodeAddress(loc.userLocation);
          if (geocodeResult.lat && geocodeResult.lng) {
            waypoints.push({
              latLng: L.latLng(geocodeResult.lat, geocodeResult.lng),
              name: loc.userName,
            });
          } else {
            console.warn(`No geocoding results for location: ${loc.userLocation}`);
          }
        }

        if (routingControlRef.current) {
          mapInstanceRef.current.removeControl(routingControlRef.current);
        }

        routingControlRef.current = L.Routing.control({
          waypoints,
          routeWhileDragging: true,
          showAlternatives: true,
          lineOptions: {
            styles: [{ color: "#1890ff", weight: 4 }],
          },
          createMarker: (i, waypoint, n) => L.marker(waypoint.latLng, {
            icon: L.icon({
              iconUrl: i === 0
                ? "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png"
                : "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon-2x.png",
              iconSize: i === 0 ? [25, 41] : [20, 32],
              iconAnchor: i === 0 ? [12, 41] : [10, 32],
            }),
          }),
        }).addTo(mapInstanceRef.current);

        mapInstanceRef.current.fitBounds(
          L.latLngBounds(waypoints.map((wp) => wp.latLng))
        );
      });

      updateRoute();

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
          routingControlRef.current = null;
        }
      };
    }).catch((error) => {
      console.error("Error loading Leaflet or leaflet-routing-machine:", error);
      alert("Erreur lors du chargement des bibliothèques de carte");
    });
  }, [mapRef, mapInstanceRef, markerRef, routingControlRef, locations]);

  return null;
}

export default RdvManagement;