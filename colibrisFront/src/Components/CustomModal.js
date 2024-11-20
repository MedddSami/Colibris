import React, { useState } from "react";

const CustomModal = ({ isOpen, onClose, onSave, selectedDate }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Create the event object
    const newEvent = {
      id: Date.now().toString(), // Use timestamp as a unique ID
      title,
      description,
      start: startTime,
      end: endTime,
    };

    // Call the onSave function to add the event
    onSave(newEvent);
    onClose(); // Close the modal after saving
  };

  return (
    isOpen && (
      <div className="modal-overlay">
        <div className="modal">
          <h2>Add Event on {selectedDate}</h2>
          <form onSubmit={handleSubmit}>
            <label>
              Event Title:
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <label>
              Description:
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <label>
              Start Time:
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </label>
            <label>
              End Time:
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </label>
            <button type="submit">Save Event</button>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </form>
        </div>
      </div>
    )
  );
};

export default CustomModal;
