import React, { useState } from 'react';
import './UpcomingAppointments.css';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaPen, FaTimes, FaFilter } from 'react-icons/fa';

const UpcomingAppointments = () => {
    const [appointments, setAppointments] = useState([
        {
            id: 1,
            date: "2023-07-15",
            displayDate: "15 Juillet 2023",
            time: "10:00 - 11:00",
            type: "Collecte standard",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 2,
            date: "2023-07-20",
            displayDate: "20 Juillet 2023",
            time: "14:30 - 15:30",
            type: "Collecte express",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 3,
            date: "2023-07-25",
            displayDate: "25 Juillet 2023",
            time: "09:00 - 10:00",
            type: "Collecte standard",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 4,
            date: "2023-08-05",
            displayDate: "5 Août 2023",
            time: "11:00 - 12:00",
            type: "Collecte express",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 5,
            date: "2023-08-12",
            displayDate: "12 Août 2023",
            time: "15:00 - 16:00",
            type: "Collecte standard",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 6,
            date: "2023-08-18",
            displayDate: "18 Août 2023",
            time: "10:30 - 11:30",
            type: "Collecte express",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        },
        {
            id: 7,
            date: "2023-09-02",
            displayDate: "2 Septembre 2023",
            time: "14:00 - 15:00",
            type: "Collecte standard",
            address: "123 Rue de la République, Paris",
            status: "Confirmé"
        }
    ]);

    // État pour la pagination
    const [currentPage, setCurrentPage] = useState(1);
    const appointmentsPerPage = 4;

    // État pour le filtre
    const [dateFilter, setDateFilter] = useState('');

    // Filtrer les rendez-vous par date
    const filteredAppointments = appointments.filter(app =>
        dateFilter ? app.date.includes(dateFilter) : true
    );

    // Pagination
    const indexOfLastAppointment = currentPage * appointmentsPerPage;
    const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
    const currentAppointments = filteredAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
    const totalPages = Math.ceil(filteredAppointments.length / appointmentsPerPage);

    const [showRescheduleModal, setShowRescheduleModal] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [newDate, setNewDate] = useState("");

    const handleReschedule = (appointment) => {
        setSelectedAppointment(appointment);
        setShowRescheduleModal(true);
    };

    const handleCancel = (id) => {
        setAppointments(appointments.filter(app => app.id !== id));
        // Recalculer la page si nécessaire
        if (currentAppointments.length === 1 && currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const confirmReschedule = () => {
        if (!newDate) return;

        const updatedAppointments = appointments.map(app =>
            app.id === selectedAppointment.id
                ? {
                    ...app,
                    date: newDate,
                    displayDate: new Date(newDate).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                    }),
                    status: "Reporté"
                }
                : app
        );

        setAppointments(updatedAppointments);
        setShowRescheduleModal(false);
        setNewDate("");
    };

    return (
        <div className="appointments-container-user">
            <h2>Mes collectes à venir</h2>

            {/* Filtre par date */}
            <div className="filter-section-upcoming">
                <FaFilter className="filter-icon" />
                <label>Filtrer par mois :</label>
                <input
                    type="month"
                    value={dateFilter}
                    onChange={(e) => {
                        setDateFilter(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="filter-input"
                />
                {dateFilter && (
                    <button
                        onClick={() => {
                            setDateFilter('');
                            setCurrentPage(1);
                        }}
                        className="clear-filter"
                    >
                        Tout voir
                    </button>
                )}
            </div>

            {currentAppointments.length === 0 ? (
                <p className="no-appointments">
                    {dateFilter
                        ? "Aucun rendez-vous prévu ce mois-ci"
                        : "Aucun rendez-vous à venir"}
                </p>
            ) : (
                <>
                    <div className="appointments-list-user">
                        {currentAppointments.map(appointment => (
                            <div key={appointment.id} className="appointment-card-user">
                                <div className="appointment-info-user">
                                    <h3>{appointment.type}</h3>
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
                                    <p className="appointment-status">
                                        Statut: <span className={`status-${appointment.status.toLowerCase()}`}>
                                            {appointment.status}
                                        </span>
                                    </p>
                                </div>

                                <div className="appointment-actions">
                                    <button
                                        onClick={() => handleReschedule(appointment)}
                                        className="reschedule-btn"
                                    >
                                        <FaPen className="action-icon" /> Reporter
                                    </button>
                                    <button
                                        onClick={() => handleCancel(appointment.id)}
                                        className="cancel-btn-upcoming"
                                    >
                                        <FaTimes className="action-icon" /> Annuler
                                    </button>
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

            {/* Modal pour reporter */}
            {showRescheduleModal && (
                <div className="modal-overlay-user">
                    <div className="reschedule-modal">
                        <h3>Reporter le rendez-vous</h3>
                        <div className="modal-content-upcoming">
                            <p><strong>Type:</strong> {selectedAppointment?.type}</p>
                            <p><strong>Date actuelle:</strong> {selectedAppointment?.displayDate}</p>
                            <p><strong>Heure:</strong> {selectedAppointment?.time}</p>

                            <div className="form-group-upcoming">
                                <label>Nouvelle date :</label>
                                <input
                                    type="date"
                                    value={newDate}
                                    min={new Date().toISOString().split('T')[0]}
                                    onChange={(e) => setNewDate(e.target.value)}
                                    className="date-input"
                                />
                            </div>
                        </div>

                        <div className="modal-actions-profile">
                            <button
                                onClick={() => {
                                    setShowRescheduleModal(false);
                                    setNewDate("");
                                }}
                                className="modal-btn cancel-btn-upcoming"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={confirmReschedule}
                                className="modal-btn confirm-btn-upcoming"
                                disabled={!newDate}
                            >
                                Confirmer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UpcomingAppointments;