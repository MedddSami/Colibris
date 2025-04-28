import React from "react";
import "../Calendar/Calendar.css";

function BookingHistory() {
  const [bookings, setBookings] = React.useState([]);

  React.useEffect(() => {
    const fetchBookings = async () => {
      try {
        /*
        const token = localStorage.getItem("authToken");
        const response = await axios.get(
          "http://localhost:5001/user/my-collections",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setBookings(response.data);
        */
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des réservations :",
          error
        );
      }
    };
    fetchBookings();
  }, []);

  return (
    <div className="booking-history">
      <h2>Historique des collectes</h2>
      {bookings.length === 0 ? (
        <div className="empty-message">Aucune collecte précédente trouvée</div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => (
            <div key={booking._id} className="booking-item">
              <div className="booking-date">
                <span>
                  {new Date(booking.date).toLocaleDateString("fr-FR", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
                <span className={`booking-status status-${booking.status}`}>
                  {booking.status}
                </span>
              </div>
              <div className="booking-meta">
                <p>
                  ID de la collecte : <code>{booking.collectionId}</code>
                </p>
                <p>
                  Réservé le :{" "}
                  {new Date(booking.createdAt).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BookingHistory;
