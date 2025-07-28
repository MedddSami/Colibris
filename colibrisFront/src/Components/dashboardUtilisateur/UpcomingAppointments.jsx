import React, { useState, useEffect } from 'react';
import './UpcomingAppointments.css';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import moment from 'moment';

const UpcomingAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [dateFilter, setDateFilter] = useState('');
    const [showRescheduleModal, setShowRescheduleModal] = useState(false);
    const [showCancelConfirmModal, setShowCancelConfirmModal] = useState(false);
    const [showRescheduleConfirmModal, setShowRescheduleConfirmModal] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [newDate, setNewDate] = useState('');
    const appointmentsPerPage = 4;
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        if (token) {
            fetchReservations();
        } else {
            console.log('No auth token found');
            toast.error('Veuillez vous connecter pour voir les collectes à venir');
        }
    }, [token]);

    const fetchReservations = async () => {
        try {
            console.log('Fetching reservations from /history');
            const response = await axios.get('http://localhost:5001/history', {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 5000,
            });

            console.log('API Response:', response.data);

            const history = Array.isArray(response.data) ? response.data : [];
            if (history.length === 0) {
                console.log('No reservations found in API response');
            }

            const formattedReservations = history
                .filter(entry => {
                    const rawDate = entry.reservation?.collection?.date;
                    const reservationDate = moment(rawDate);
                    if (!reservationDate.isValid()) {
                        console.log(`Invalid date for reservation ${entry._id}:`, rawDate);
                        return false;
                    }
                    const isUpcoming = reservationDate.isSameOrAfter(moment(), 'day');
                    console.log(`Reservation ${entry._id} - Date: ${rawDate}, Is Upcoming: ${isUpcoming}, Status: ${entry.reservation?.status}`);
                    return isUpcoming;
                })
                .map(entry => ({
                    id: entry._id || `fallback-${Math.random()}`,
                    reservationId: entry.reservation?._id || 'N/A',
                    date: entry.reservation?.collection?.date
                        ? moment(entry.reservation.collection.date).format('DD/MM/YYYY')
                        : 'N/A',
                    displayDate: entry.reservation?.collection?.date
                        ? moment(entry.reservation.collection.date).format('DD MMMM YYYY')
                        : 'Non spécifié',
                    title: entry.reservation?.collection?.title || 'Inconnu',
                    collectionType: entry.reservation?.collectionType || 'N/A',
                    collectionTypeOther: entry.reservation?.collectionTypeOther || '',
                    estimatedVolume: entry.reservation?.estimatedVolume || 'N/A',
                    estimatedVolumeOther: entry.reservation?.estimatedVolumeOther || '',
                    time: entry.reservation?.selectedTime || entry.reservation?.collection?.time?.[0] || 'N/A',
                    address: entry.reservation?.tempLocation || 'Non spécifié',
                    status: entry.reservation?.status === 'reported' ? 'pending' : entry.reservation?.status || 'pending',
                    prix: entry.reservation?.collection?.prix || 0,
                    suggestedCollection: entry.reservation?.suggestedCollection
                        ? {
                            id: entry.reservation.suggestedCollection._id || 'N/A',
                            title: entry.reservation.suggestedCollection.title || 'N/A',
                            date: entry.reservation.suggestedCollection.date
                                ? moment(entry.reservation.suggestedCollection.date).format('DD/MM/YYYY')
                                : 'N/A',
                            time: entry.reservation.suggestedCollection.time?.[0] || 'N/A',
                            prix: entry.reservation.suggestedCollection.prix || 0,
                        }
                        : null,
                }));

            console.log('Formatted Upcoming Appointments:', formattedReservations);
            setAppointments(formattedReservations);

            if (formattedReservations.length === 0) {
                console.log('No upcoming appointments after filtering');
                toast.info('Aucune collecte à venir trouvée');
            }
        } catch (error) {
            console.error('Error fetching reservations:', error);
            toast.error(error.response?.data?.msg || 'Erreur lors du chargement des réservations');
            setAppointments([]);
        }
    };

    const filteredAppointments = appointments.filter(app =>
        dateFilter ? moment(app.date, 'DD/MM/YYYY').format('YYYY-MM') === dateFilter : true
    );

    console.log('Filtered Appointments:', filteredAppointments);

    const indexOfLastAppointment = currentPage * appointmentsPerPage;
    const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
    const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
    const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage);

    const handleCancel = async (reservationId) => {
        try {
            console.log(`Canceling reservation: ${reservationId}`);
            const response = await axios.patch(
                `http://localhost:5001/cancel-reservation/${reservationId}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            console.log('Cancel response:', response.data);
            toast.success('Réservation annulée avec succès !');
            await fetchReservations();
            if (currentAppointments.length === 1 && currentPage > 1) {
                setCurrentPage(currentPage - 1);
            }
            setShowCancelConfirmModal(false);
            setSelectedAppointment(null);
        } catch (error) {
            console.error('Error canceling reservation:', error);
            console.error('Error details:', error.response?.data || error.message);
            toast.error(error.response?.data?.msg || 'Erreur lors de l\'annulation de la réservation');
        }
    };

    const handleReschedule = (appointment) => {
        if (!['pending', 'confirmed', 'incoming'].includes(appointment.status)) {
            console.log(`Cannot reschedule appointment ${appointment.id} with status ${appointment.status}`);
            toast.info('Seules les réservations en attente, confirmées ou à venir peuvent être reportées');
            return;
        }
        console.log(`Opening reschedule modal for appointment: ${appointment.id}`);
        setSelectedAppointment(appointment);
        setNewDate('');
        setShowRescheduleModal(true);
    };

    const confirmReschedule = async () => {
        if (!newDate || !selectedAppointment) {
            console.log('Missing new date or selected appointment');
            toast.error('Veuillez sélectionner une nouvelle date');
            return;
        }

        try {
            console.log(`Fetching available collections for date: ${newDate}`);
            const response = await axios.get('http://localhost:5001/available-collections', {
                headers: { Authorization: `Bearer ${token}` },
            });

            console.log('Available Collections:', response.data);

            const matchingCollection = response.data.find(col =>
                moment(col.date, 'DD/MM/YYYY').format('YYYY-MM-DD') === moment(newDate, 'YYYY-MM-DD').format('YYYY-MM-DD')
            );

            if (!matchingCollection) {
                console.log('No matching collection found for selected date:', newDate);
                console.log('Available collection dates:', response.data.map(col => col.date));
                toast.error('Aucune collecte disponible pour la date sélectionnée');
                return;
            }

            console.log(`Submitting reschedule for reservation ${selectedAppointment.reservationId} to collection ${matchingCollection._id}`);
            await axios.post(
                `http://localhost:5001/report-reservation/${selectedAppointment.reservationId}/${matchingCollection._id}`,
                { selectedTime: matchingCollection.time[0] || selectedAppointment.time },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setShowRescheduleModal(false);
            setShowRescheduleConfirmModal(true);
        } catch (error) {
            console.error('Error rescheduling:', error);
            console.error('Error details:', error.response?.data || error.message);
            toast.error(error.response?.data?.msg || 'Erreur lors de la suggestion de date');
        }
    };

    const confirmRescheduleFinal = async () => {
        toast.success('Nouvelle date suggérée avec succès');
        await fetchReservations();
        setShowRescheduleConfirmModal(false);
        setSelectedAppointment(null);
        setNewDate('');
    };

    return (
        <div className="upcoming-appointments-container">
            <h2>Mes collectes à venir</h2>
            <div className="upcoming-filter-section">
                <label>Filtrer par mois :</label>
                <input
                    type="month"
                    value={dateFilter}
                    onChange={(e) => {
                        setDateFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="upcoming-filter-input"
                />
                {dateFilter && (
                    <button
                        onClick={() => {
                            setDateFilter('');
                            setCurrentPage(1);
                        }}
                        className="upcoming-clear-filter-btn"
                    >
                        Tout voir
                    </button>
                )}
            </div>

            {currentAppointments.length === 0 ? (
                <p className="upcoming-no-appointments">
                    {dateFilter
                        ? 'Aucun rendez-vous prévu ce mois-ci'
                        : 'Aucun rendez-vous à venir'}
                </p>
            ) : (
                <>
                    <div className="upcoming-appointments-list">
                        {currentAppointments.map(appointment => (
                            <div key={appointment.id} className="upcoming-appointment-card">
                                <div className="upcoming-appointment-info">
                                    <h3>{appointment.title}</h3>
                                    <p className="appointment-detail">
                                        <FaCalendarAlt className="detail-icon" />
                                        <span>{appointment.displayDate}</span>
                                    </p>
                                    <p className="appointment-detail">
                                        <FaClock className="detail-icon" />
                                        <span>{appointment.time}</span>
                                    </p>
                                    <p className="appointment-detail">
                                        <FaMapMarkerAlt className="detail-icon" />
                                        <span>{appointment.address}</span>
                                    </p>
                                    <p className="appointment-detail">
                                        <span>Type: {appointment.collectionType}</span>
                                        {appointment.collectionType === 'Autre' && appointment.collectionTypeOther && (
                                            <span> ({appointment.collectionTypeOther})</span>
                                        )}
                                    </p>
                                    <p className="appointment-detail">
                                        <span>Quantité: {appointment.estimatedVolume}</span>
                                        {appointment.estimatedVolume === 'Autre' && appointment.estimatedVolumeOther && (
                                            <span> ({appointment.estimatedVolumeOther})</span>
                                        )}
                                    </p>
                                    <p className="appointment-status">
                                        Statut: <span className={`upcoming-status-${appointment.status.toLowerCase()}`}>
                                            {appointment.status === 'confirmed' ? 'Confirmé' :
                                                appointment.status === 'pending' ? 'En attente' :
                                                    appointment.status === 'incoming' ? 'À venir' :
                                                        appointment.status === 'cancelled' ? 'Annulé' :
                                                            'Inconnu'}
                                        </span>
                                    </p>
                                    {appointment.suggestedCollection && (
                                        <div className="particulier-suggested-collection">
                                            <p><strong>Nouvelle collecte suggérée :</strong></p>
                                            <p>Titre: {appointment.suggestedCollection.title || 'N/A'}</p>
                                            <p>Date: {appointment.suggestedCollection.date || 'N/A'}</p>
                                            <p>Heure: {appointment.suggestedCollection.time || 'N/A'}</p>
                                            <p>Prix: {appointment.suggestedCollection.prix ? appointment.suggestedCollection.prix.toFixed(2) : '0.00'} TND</p>
                                        </div>
                                    )}
                                </div>
                                {['cancelled', 'pending'].includes(appointment.status) ? (
                                    <div className="upcoming-appointment-actions">
                                        <p className={`upcoming-status-${appointment.status.toLowerCase()}`}>
                                            {appointment.status === 'cancelled' ? 'Annulé' : 'En attente'}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="upcoming-appointment-actions">
                                        <button
                                            onClick={() => handleReschedule(appointment)}
                                            className="upcoming-reschedule-btn"
                                        >
                                            Reporter
                                        </button>
                                        <button
                                            onClick={() => {
                                                setSelectedAppointment(appointment);
                                                setShowCancelConfirmModal(true);
                                            }}
                                            className="upcoming-cancel-btn"
                                        >
                                            Annuler
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    {totalPages > 1 && (
                        <div className="upcoming-pagination">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="upcoming-pagination-btn"
                            >
                                Précédent
                            </button>
                            <div className="page-numbers">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`upcoming-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="upcoming-pagination-btn"
                            >
                                Suivant
                            </button>
                        </div>
                    )}
                </>
            )}
            {showRescheduleModal && selectedAppointment && (
                <div className="upcoming-modal-overlay">
                    <div className="upcoming-reschedule-modal">
                        <h3>Reporter le rendez-vous</h3>
                        <p><strong>Titre:</strong> {selectedAppointment.title}</p>
                        <p><strong>Date actuelle:</strong> {selectedAppointment.displayDate}</p>
                        <p><strong>Heure:</strong> {selectedAppointment.time}</p>
                        <p><strong>Type:</strong> {selectedAppointment.collectionType}
                            {selectedAppointment.collectionType === 'Autre' && selectedAppointment.collectionTypeOther && (
                                <span> ({selectedAppointment.collectionTypeOther})</span>
                            )}
                        </p>
                        <p><strong>Quantité:</strong> {selectedAppointment.estimatedVolume}
                            {selectedAppointment.estimatedVolume === 'Autre' && selectedAppointment.estimatedVolumeOther && (
                                <span> ({selectedAppointment.estimatedVolumeOther})</span>
                            )}
                        </p>
                        <div className="upcoming-form-group">
                            <label>Nouvelle date :</label>
                            <input
                                type="date"
                                value={newDate}
                                min={moment().format('YYYY-MM-DD')}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="upcoming-date-input"
                            />
                        </div>
                        <div className="upcoming-modal-actions">
                            <button
                                onClick={() => {
                                    setShowRescheduleModal(false);
                                    setSelectedAppointment(null);
                                    setNewDate('');
                                }}
                                className="upcoming-modal-btn upcoming-modal-cancel-btn"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmReschedule}
                                className="upcoming-modal-btn upcoming-confirm-btn"
                                disabled={!newDate}
                            >
                                Confirmer
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showCancelConfirmModal && selectedAppointment && (
                <div className="upcoming-modal-overlay">
                    <div className="upcoming-reschedule-modal">
                        <h3>Confirmer l'annulation</h3>
                        <p>Êtes-vous sûr de vouloir annuler la collecte : <strong>{selectedAppointment.title}</strong> le {selectedAppointment.displayDate} ?</p>
                        <div className="upcoming-modal-actions">
                            <button
                                onClick={() => setShowCancelConfirmModal(false)}
                                className="upcoming-modal-btn upcoming-modal-cancel-btn"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => handleCancel(selectedAppointment.reservationId)}
                                className="upcoming-modal-btn upcoming-confirm-btn"
                            >
                                Confirmer
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showRescheduleConfirmModal && selectedAppointment && (
                <div className="upcoming-modal-overlay">
                    <div className="upcoming-reschedule-modal">
                        <h3>Collecte reportée</h3>
                        <p>Votre demande de report pour la collecte <strong>{selectedAppointment.title}</strong> a été soumise avec succès.</p>
                        <div className="upcoming-modal-actions">
                            <button
                                onClick={confirmRescheduleFinal}
                                className="upcoming-modal-btn upcoming-confirm-btn"
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <ToastContainer />
        </div>
    );
};

export default UpcomingAppointments;