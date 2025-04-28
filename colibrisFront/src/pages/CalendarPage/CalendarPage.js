import React, { useState, useEffect } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import moment from "moment";
import axios from "axios";
import "./CalendarPage.css";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({ location: "", time: "" });
  const [userCollections, setUserCollections] = useState([]);

  useEffect(() => {
    const fetchCollections = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return console.error("No token found!");
      const decoded_token = jwtDecode(token);
      console.log("Decoded token:", decoded_token);

      try {
        const response = await axios.get(
          "http://localhost:5001/admin/available-collections",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setEvents(response.data);
      } catch (error) {
        console.error("Error fetching collections:", error);
      }
    };

    const fetchUserCollections = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;
      try {
        const response = await axios.get(
          "http://localhost:5001/user/my-collections",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setUserCollections(response.data);
      } catch (error) {
        console.error("Error fetching user collections:", error);
      }
    };

    fetchCollections();
    fetchUserCollections();
  }, []);

  const handleAddEvent = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) return alert("Unauthorized");

    const collectionData = {
      location: formData.location,
      date: moment(date).format("YYYY-MM-DD"),
      time: formData.time,
    };

    try {
      const response = await axios.post(
        "http://localhost:5001/admin/set-collection-dates",
        collectionData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      toast.success("Collection added successfully 🎉");
      setEvents([...events, response.data]);
    } catch (error) {
      console.error("Error adding collection:", error);
      alert("Failed to add collection");
    }
  };

  return (
    <div className="calendar-page">
      <div className="calendar-section">
        <h2>{moment(date).format("MMMM D, YYYY")}</h2>
        <Calendar
          onChange={setDate}
          value={date}
          tileContent={({ date }) => {
            const formattedDate = moment(date).format("YYYY-MM-DD");
            const eventForDate = events.find(
              (event) => event.date === formattedDate
            );
            return eventForDate ? (
              <div className="event-indicator">
                {eventForDate.location} - {eventForDate.time}
              </div>
            ) : null;
          }}
        />
      </div>

      <div className="form-section">
        <input
          name="location"
          placeholder="Location"
          value={formData.location}
          onChange={(e) =>
            setFormData({ ...formData, location: e.target.value })
          }
        />
        <input
          type="time"
          name="time"
          value={formData.time}
          onChange={(e) => setFormData({ ...formData, time: e.target.value })}
        />
        <button onClick={handleAddEvent}>Add Collection</button>
      </div>

      <div className="events-section">
        <h3>Available Collections</h3>
        {events.map((event) => (
          <div key={event._id} className="event-card">
            <h4>{event.location}</h4>
            <p>
              {event.date} – {event.time}
            </p>
          </div>
        ))}
      </div>

      <div className="booked-section">
        <h3>Your Booked Collections</h3>
        {userCollections.length === 0 ? (
          <p>No collections booked yet.</p>
        ) : (
          userCollections.map((collection) => (
            <div key={collection._id} className="event-card">
              <h4>{collection.location}</h4>
              <p>
                {collection.date} – {collection.time}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CalendarPage;
