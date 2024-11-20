import React, { useState } from "react";
import moment from "moment"; // Import moment for date formatting
import SideBar from "../../Components/SideBar/SideBar";
import Calendar from "react-calendar";
import "./EventsPage.css";

// List of regions in Tunisia
const tunisianRegions = [
  "Tunis",
  "Ariana",
  "Ben Arous",
  "Manouba",
  "Nabeul",
  "Zaghouan",
  "Bizerte",
  "Beja",
  "Jendouba",
  "Kef",
  "Siliana",
  "Kairouan",
  "Kasserine",
  "Sidi Bouzid",
  "Gabes",
  "Medenine",
  "Tataouine",
  "Sfax",
  "Mahdia",
  "Monastir",
  "Kébili",
  "Gafsa",
  "Tozeur",
  "El Kef",
  "Sousse",
];

const EventsPage = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
    region: "", // New field for region
  });
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [date, setDate] = useState(new Date());

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAddEvent = () => {
    if (selectedEvent) {
      // Update event
      setEvents((prevEvents) =>
        prevEvents.map((event) =>
          event.id === selectedEvent.id ? { ...event, ...formData } : event
        )
      );
    } else {
      // Add new event
      setEvents([
        ...events,
        {
          ...formData,
          id: events.length + 1, // Generate a new ID (for simplicity)
          date: moment(date).format("YYYY-MM-DD"), // Format the date
        },
      ]);
    }
    setFormData({
      title: "",
      description: "",
      startTime: "",
      endTime: "",
      region: "", // Reset region after adding event
    });
    setSelectedEvent(null);
  };

  const handleEditEvent = (event) => {
    setFormData({
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      region: event.region, // Include region when editing
    });
    setSelectedEvent(event);
  };

  const handleDeleteEvent = (id) => {
    setEvents(events.filter((event) => event.id !== id));
  };

  const onChange = (newDate) => {
    setDate(newDate);
  };

  // Function to check if a day has events
  const hasEvent = (day) => {
    const formattedDate = moment(day).format("YYYY-MM-DD");
    return events.some((event) => event.date === formattedDate);
  };

  return (
    <div className="events-page">
      <SideBar />
      <div className="main-content">
        <div className="calendar-page">
          <div className="calendar-section">
            <h2>{moment(date).format("MMMM D, YYYY")}</h2>
            <Calendar
              onChange={onChange}
              value={date}
              tileClassName={({ date, view }) => {
                if (hasEvent(date)) {
                  return "event-day"; // Add a class for event days
                }
                return "";
              }}
            />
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
            <select
              name="region"
              value={formData.region}
              onChange={handleInputChange}
            >
              <option value="">Select Region</option>
              {tunisianRegions.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
            <button onClick={handleAddEvent}>
              {selectedEvent ? "Update Event" : "Add Event"}
            </button>
          </div>
          <div className="events-section">
            <h3>Events</h3>
            {events
              .filter(
                (event) => event.date === moment(date).format("YYYY-MM-DD")
              )
              .map((event) => (
                <div key={event.id} className="event-card">
                  <h4>{event.title}</h4>
                  <p>{event.description}</p>
                  <p>
                    Start: {event.startTime} - End: {event.endTime}
                  </p>
                  <p>Region: {event.region}</p> {/* Display region */}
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
      </div>
    </div>
  );
};

export default EventsPage;
