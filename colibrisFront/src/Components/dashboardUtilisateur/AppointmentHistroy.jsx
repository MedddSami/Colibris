import React, { useState, useEffect } from 'react'; import './AppointmentHistory.css'; import { FaCalendarAlt, FaStar, FaRegStar, FaFilter, FaSearch } from 'react-icons/fa'; import axios from 'axios'; import { ToastContainer, toast } from 'react-toastify'; import 'react-toastify/dist/ReactToastify.css'; import moment from 'moment';
const AppointmentHistory = () => {
    const [pastAppointments, setPastAppointments] = useState([]); const [currentPage, setCurrentPage] = useState(1); const [dateFilter, setDateFilter] = useState(''); const [ratingFilter, setRatingFilter] = useState(0); const [searchTerm, setSearchTerm] = useState(''); const appointmentsPerPage = 4; const token = localStorage.getItem('authToken');
    useEffect(() => {
        if (token) {
            fetchReservations();
        } else {
            console.log('No auth token found');
            toast.error('Veuillez vous connecter pour voir l\'historique');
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
                    const isPast = reservationDate.isBefore(moment(), 'day');
                    console.log(`Reservation ${entry._id} - Date: ${rawDate}, Is Past: ${isPast}, Status: ${entry.reservation?.status}`);
                    return isPast && entry.reservation?.status !== 'cancelled';
                })
                .map(entry => ({
                    id: entry._id || `fallback-${Math.random()}`,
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
                    status: entry.reservation?.status || 'unknown',
                    rating: entry.reservation?.rating || 0,
                }));

            console.log('Formatted Past Appointments:', formattedReservations);
            setPastAppointments(formattedReservations);

            if (formattedReservations.length === 0) {
                console.log('No past appointments after filtering');
                toast.info('Aucun historique de collecte trouvé');
            }
        } catch (error) {
            console.error('Error fetching reservations:', error);
            toast.error(error.response?.data?.msg || 'Erreur lors du chargement des réservations');
            setPastAppointments([]);
        }
    };

    const filteredAppointments = pastAppointments.filter(app =>
        (dateFilter ? app.date.includes(dateFilter) : true) &&
        (ratingFilter ? app.rating >= ratingFilter : true) &&
        (searchTerm ? app.title.toLowerCase().includes(searchTerm.toLowerCase()) : true)
    );

    console.log('Filtered Appointments:', filteredAppointments);

    const indexOfLastAppointment = currentPage * appointmentsPerPage;
    const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
    const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
    const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage);

    const renderStars = (rating) => {
        return Array(5).fill(0).map((_, i) => (
            i < rating
                ? <FaStar key={i} className="history-star filled" />
                : <FaRegStar key={i} className="history-star" />
        ));
    };

    const clearFilters = () => {
        setDateFilter('');
        setRatingFilter(0);
        setSearchTerm('');
        setCurrentPage(1);
    };

    return (
        <div className="history-appointments-container">
            <h2>Historique des collectes</h2>
            <div className="history-filters-section">
                <div className="history-search-filter">
                    <FaSearch className="history-search-icon" />
                    <input
                        type="text"
                        placeholder="Rechercher par titre..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="history-search-input"
                    />
                </div>
                <div className="history-filter-group">
                    <FaFilter className="history-filter-icon" />
                    <label>Mois :</label>
                    <input
                        type="month"
                        value={dateFilter}
                        onChange={(e) => {
                            setDateFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="history-filter-input"
                    />
                </div>
                {(dateFilter || ratingFilter > 0 || searchTerm) && (
                    <button onClick={clearFilters} className="history-clear-filters-btn">
                        Réinitialiser
                    </button>
                )}
            </div>

            {currentAppointments.length === 0 ? (
                <p className="history-no-appointments">
                    {dateFilter || ratingFilter > 0 || searchTerm
                        ? 'Aucun résultat correspondant aux filtres'
                        : 'Aucun historique de collecte'}
                </p>
            ) : (
                <>
                    <div className="history-list">
                        {currentAppointments.map(appointment => (
                            <div key={appointment.id} className="history-card">
                                <div className="history-info">
                                    <h3>{appointment.title}</h3>
                                    <p className="history-detail">
                                        <FaCalendarAlt className="detail-icon" />
                                        <span>{appointment.displayDate}</span>
                                    </p>
                                    <p className="history-detail">
                                        <span>Type: {appointment.collectionType}</span>
                                        {appointment.collectionType === 'Autre' && appointment.collectionTypeOther && (
                                            <span> ({appointment.collectionTypeOther})</span>
                                        )}
                                    </p>
                                    <p className="history-detail">
                                        <span>Quantité: {appointment.estimatedVolume}</span>
                                        {appointment.estimatedVolume === 'Autre' && appointment.estimatedVolumeOther && (
                                            <span> ({appointment.estimatedVolumeOther})</span>
                                        )}
                                    </p>
                                    <p className="history-status">
                                        Statut: <span className={`history-status-${appointment.status.toLowerCase()}`}>
                                            {appointment.status === 'confirmed' ? 'Terminé' : appointment.status}
                                        </span>
                                    </p>
                                    <div className="history-rating-container">
                                        <span>Note :</span>
                                        <div className="history-stars">
                                            {renderStars(appointment.rating)}
                                            <span className="history-rating-text">({appointment.rating}/5)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {totalPages > 1 && (
                        <div className="history-pagination">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="history-pagination-btn"
                            >
                                Précédent
                            </button>
                            <div className="history-page-numbers">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`history-page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="history-pagination-btn"
                            >
                                Suivant
                            </button>
                        </div>
                    )}
                </>
            )}
            <ToastContainer />
        </div>
    );

};
export default AppointmentHistory;