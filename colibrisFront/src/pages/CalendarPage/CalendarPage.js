import React, { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./CalendarPage.css";
import moment from "moment";
import SideBar from "../../Components/SideBar/SideBar";

function CalendarPage() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
  });

  // Handle calendar date change
  const onChange = (date) => {
    setDate(date);
    setSelectedEvent(null);
  };

  // Handle form input change
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Add or update an event
  const handleAddEvent = () => {
    if (selectedEvent) {
      setEvents(
        events.map((event) =>
          event.id === selectedEvent.id
            ? { ...selectedEvent, ...formData }
            : event
        )
      );
    } else {
      setEvents([
        ...events,
        {
          id: Date.now(),
          date: moment(date).format("YYYY-MM-DD"),
          ...formData,
        },
      ]);
    }
    setFormData({ title: "", description: "", startTime: "", endTime: "" });
    setSelectedEvent(null);
  };

  // Edit an event
  const handleEditEvent = (event) => {
    setFormData(event);
    setSelectedEvent(event);
  };

  // Delete an event
  const handleDeleteEvent = (id) => {
    setEvents(events.filter((event) => event.id !== id));
  };

  return (
    <>
      <div className="calendar-page">
        <div className="calendar-section">
          <h2>{moment(date).format("MMMM D, YYYY")}</h2>
          <Calendar onChange={onChange} value={date} />
        </div>
        <div className="form-section">
          <input
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleInputChange}
          />
          <input
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleInputChange}
          />
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleInputChange}
          />
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleInputChange}
          />
          <button onClick={handleAddEvent}>
            {selectedEvent ? "Update Event" : "Add Event"}
          </button>
        </div>
        <div className="events-section">
          <h3>Events</h3>
          {events
            .filter((event) => event.date === moment(date).format("YYYY-MM-DD"))
            .map((event) => (
              <div key={event.id} className="event-card">
                <h4>{event.title}</h4>
                <p>{event.description}</p>
                <p>
                  Start: {event.startTime} - End: {event.endTime}
                </p>
                <div className="icon-container">
                  <button
                    onClick={() => handleEditEvent(event)}
                    className="icon-button"
                  >
                    <i className="fas fa-edit"></i>
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(event.id)}
                    className="icon-button"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}

export default CalendarPage;
