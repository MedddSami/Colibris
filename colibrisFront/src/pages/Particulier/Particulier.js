/*import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import axios from "axios";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Particulier.css";
import { jwtDecode } from "jwt-decode";

function Particulier() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchCollections = async () => {
      const token = localStorage.getItem("authToken");

      try {
        const response = await axios.get(
          "http://localhost:5001/available-collections",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const formattedEvents = response.data
          .map((event) => {
            const fullDateString = `${event.date} ${event.time}`;
            const parsedDate = moment(fullDateString, "DD/MM/YYYY hh:mm A");

            if (!parsedDate.isValid()) {
              console.error(
                `Invalid date-time format for event: ${event.date} ${event.time}`
              );
              return {};
            }

            const formattedTime = parsedDate.format("hh:mm A");

            return {
              id: event._id,
              title: `Collection at ${formattedTime}`,
              start: parsedDate.toISOString(),
              end: parsedDate.toISOString(),
              description: `Collection in ${event.location}`,
              booked: false,
            };
          })
          .filter((event) => Object.keys(event).length > 0);

        setEvents(formattedEvents);
      } catch (error) {
        console.error("Error fetching collections:", error);
      }
    };

    fetchCollections();
  }, []);

  const handleBookClick = async (event) => {
    const token = localStorage.getItem("authToken");
    let userId = localStorage.getItem("userId");

    if (!userId && token) {
      try {
        const decodedToken = jwtDecode(token);
        userId = decodedToken.user.id;
        localStorage.setItem("userId", userId);
      } catch (error) {
        console.error("Error decoding token:", error);
        toast.error("Invalid token, please log in again.");
        return;
      }
    }

    if (!userId) {
      toast.error("User not authenticated!");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5001/book-collection",
        { collectionId: event.id, userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);

      setEvents((prevEvents) =>
        prevEvents.map((ev) =>
          ev.id === event.id
            ? { ...ev, booked: true, backgroundColor: "gray" }
            : ev
        )
      );
    } catch (error) {
      console.error("Booking error:", error.response?.data || error.message);
      toast.error(error.response?.data?.msg || "Booking failed");
    }
  };

  const CustomEventContent = (arg) => {
    const { event } = arg;

    return (
      <div style={{ textAlign: "center" }}>
        <div>{event.title}</div>
        {!event.extendedProps.booked ? (
          <button
            style={{
              marginTop: "5px",
              backgroundColor: "#218838",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleBookClick(event);
            }}
          >
            Book
          </button>
        ) : (
          <span style={{ color: "green", fontWeight: "bold" }}>Booked</span>
        )}
      </div>
    );
  };

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        locale="fr"
        displayEventTime={false}
        eventContent={CustomEventContent}
      />
      <ToastContainer />
    </div>
  );
}

export default Particulier;*/

import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import axios from "axios";
import moment from "moment";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./Particulier.css";
import { jwtDecode } from "jwt-decode";

function Particulier() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchCollections = async () => {
      const token = localStorage.getItem("authToken");

      try {
        const response = await axios.get(
          "http://localhost:5001/available-collections",
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const formattedEvents = response.data
          .map((event) => {
            const fullDateString = `${event.date} ${event.time}`;
            const parsedDate = moment(fullDateString, "DD/MM/YYYY hh:mm A");

            if (!parsedDate.isValid()) {
              console.error(
                `Invalid date-time format for event: ${event.date} ${event.time}`
              );
              return {};
            }

            return {
              id: event._id,
              title: `Collection at ${parsedDate.format("hh:mm A")}`,
              start: parsedDate.toISOString(),
              end: parsedDate.toISOString(),
              description: `Collection in ${event.location}`,
              booked: event.booked, // Persist booked status
              backgroundColor: event.booked ? "gray" : "", // Mark booked events
            };
          })
          .filter((event) => Object.keys(event).length > 0);

        setEvents(formattedEvents);
      } catch (error) {
        console.error("Error fetching collections:", error);
      }
    };

    fetchCollections();
  }, []);

  const handleBookClick = async (event) => {
    const token = localStorage.getItem("authToken");
    let userId = localStorage.getItem("userId");

    if (!userId && token) {
      try {
        const decodedToken = jwtDecode(token);
        userId = decodedToken.user.id;
        localStorage.setItem("userId", userId);
      } catch (error) {
        console.error("Error decoding token:", error);
        toast.error("Invalid token, please log in again.");
        return;
      }
    }

    if (!userId) {
      toast.error("User not authenticated!");
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:5001/book-collection",
        { collectionId: event.id, userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(response.data.msg);

      // Update event state to mark it as booked
      setEvents((prevEvents) =>
        prevEvents.map((ev) =>
          ev.id === event.id
            ? { ...ev, booked: true, backgroundColor: "gray" }
            : ev
        )
      );
    } catch (error) {
      console.error("Booking error:", error.response?.data || error.message);
      toast.error(error.response?.data?.msg || "Booking failed");
    }
  };

  const CustomEventContent = (arg) => {
    const { event } = arg;

    return (
      <div style={{ textAlign: "center" }}>
        <div>{event.title}</div>
        {event.extendedProps.booked ? (
          <span style={{ color: "green", fontWeight: "bold" }}>Booked</span>
        ) : (
          <button
            style={{
              marginTop: "5px",
              backgroundColor: "#218838",
              color: "white",
              border: "none",
              cursor: "pointer",
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleBookClick(event);
            }}
          >
            Book
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        events={events}
        locale="fr"
        displayEventTime={false}
        eventContent={CustomEventContent}
      />
      <ToastContainer />
    </div>
  );
}

export default Particulier;
