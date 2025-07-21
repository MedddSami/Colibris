import React, { useState } from 'react';
import './AppointmentHistory.css';
import { FaCalendarAlt, FaStar, FaFilter, FaRegStar, FaSearch } from 'react-icons/fa';

const AppointmentHistory = () => {
    const [pastAppointments, setPastAppointments] = useState([
        {
            id: 1,
            date: "2023-06-10",
            displayDate: "10 Juin 2023",
            type: "Collecte standard",
            status: "Terminé",
            rating: 4
        },
        {
            id: 2,
            date: "2023-05-25",
            displayDate: "25 Mai 2023",
            type: "Collecte express",
            status: "Terminé",
            rating: 5
        },
        {
            id: 3,
            date: "2023-04-12",
            displayDate: "12 Avril 2023",
            type: "Collecte standard",
            status: "Terminé",
            rating: 3
        },
        {
            id: 4,
            date: "2023-03-28",
            displayDate: "28 Mars 2023",
            type: "Collecte express",
            status: "Terminé",
            rating: 4
        },
        {
            id: 5,
            date: "2023-02-15",
            displayDate: "15 Février 2023",
            type: "Collecte standard",
            status: "Terminé",
            rating: 2
        },
        {
            id: 6,
            date: "2023-01-30",
            displayDate: "30 Janvier 2023",
            type: "Collecte express",
            status: "Terminé",
            rating: 5
        },
        {
            id: 7,
            date: "2022-12-18",
            displayDate: "18 Décembre 2022",
            type: "Collecte standard",
            status: "Terminé",
            rating: 4
        },
        {
            id: 8,
            date: "2022-11-05",
            displayDate: "5 Novembre 2022",
            type: "Collecte express",
            status: "Terminé",
            rating: 3
        }
    ]);

    // État pour la pagination
    const [currentPage, setCurrentPage] = useState(1);
    const appointmentsPerPage = 4;

    // État pour les filtres
    const [dateFilter, setDateFilter] = useState('');
    const [ratingFilter, setRatingFilter] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    // Filtrer les rendez-vous
    const filteredAppointments = pastAppointments.filter(app =>
        (dateFilter ? app.date.includes(dateFilter) : true) &&
        (ratingFilter ? app.rating >= ratingFilter : true) &&
        (searchTerm ? app.type.toLowerCase().includes(searchTerm.toLowerCase()) : true)
    );

    // Pagination
    const indexOfLastAppointment = currentPage * appointmentsPerPage;
    const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
    const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
    const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage);

    const renderStars = (rating) => {
        return Array(5).fill(0).map((_, i) => (
            i < rating
                ? <FaStar key={i} className="star filled" />
                : <FaRegStar key={i} className="star" />
        ));
    };

    const clearFilters = () => {
        setDateFilter('');
        setRatingFilter(0);
        setSearchTerm('');
        setCurrentPage(1);
    };

    return (
        <div className="appointment-history">
            <h2>Historique des collectes</h2>

            {/* Filtres */}
            <div className="filters-section-history">
                <div className="search-filter">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Rechercher par type..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="search-input"
                    />
                </div>

                <div className="filter-group-history">
                    <FaFilter className="filter-icon" />
                    <label>Mois :</label>
                    <input
                        type="month"
                        value={dateFilter}
                        onChange={(e) => {
                            setDateFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="filter-input-history"
                    />
                </div>


                {(dateFilter || ratingFilter > 0 || searchTerm) && (
                    <button onClick={clearFilters} className="clear-filters">
                        Réinitialiser
                    </button>
                )}
            </div>

            {currentAppointments.length === 0 ? (
                <p className="no-appointments">
                    {dateFilter || ratingFilter > 0 || searchTerm
                        ? "Aucun résultat correspondant aux filtres"
                        : "Aucun historique de collecte"}
                </p>
            ) : (
                <>
                    <div className="history-list">
                        {currentAppointments.map(appointment => (
                            <div key={appointment.id} className="history-card">
                                <div className="history-info">
                                    <h3>{appointment.type}</h3>
                                    <p className="history-detail">
                                        <FaCalendarAlt className="detail-icon" />
                                        <span>{appointment.displayDate}</span>
                                    </p>
                                    <p className="history-status">
                                        Statut: <span className={`status-${appointment.status.toLowerCase()}`}>
                                            {appointment.status}
                                        </span>
                                    </p>
                                    <div className="rating-container">
                                        <span>Note :</span>
                                        <div className="stars">
                                            {renderStars(appointment.rating)}
                                            <span className="rating-text">({appointment.rating}/5)</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="pagination">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="pagination-btn"
                            >
                                Précédent
                            </button>

                            <div className="page-numbers">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="pagination-btn"
                            >
                                Suivant
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AppointmentHistory;