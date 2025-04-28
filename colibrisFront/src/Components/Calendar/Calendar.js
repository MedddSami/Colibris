import React, { useState } from "react";
import "./Calendar.css";

function Calendar({ onDateSelect, availableSpots }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const weekDays = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

  const getDatesForMonth = (year, month) => {
    const result = [];
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      result.push(new Date(year, month - 1, i));
    }
    return result;
  };

  const formatDateToString = (date) => {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getDateAvailabilityStatus = (date) => {
    const dateString = formatDateToString(date);
    const spotData = availableSpots[dateString];

    if (date < new Date().setHours(0, 0, 0, 0)) return "unavailable";
    if (!spotData) return "unavailable";
    if (spotData.maxCollection === 0) return "full";
    return "available";
  };

  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();
  const datesInMonth = getDatesForMonth(currentYear, currentMonth);
  const firstDayOfMonth = datesInMonth[0].getDay();
  const placeholders = Array(firstDayOfMonth).fill(null);
  const calendarDays = [...placeholders, ...datesInMonth];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 2, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth, 1));
  };

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button onClick={goToPreviousMonth}>←</button>
        <h2>
          {currentDate.toLocaleString("default", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <button onClick={goToNextMonth}>→</button>
      </div>

      <div className="calendar-grid">
        {weekDays.map((day, index) => (
          <div key={index} className="calendar-weekday">
            {day}
          </div>
        ))}

        {calendarDays.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} />;

          const dateString = formatDateToString(date);
          const availabilityStatus = getDateAvailabilityStatus(date);
          const spotData = availableSpots[dateString];

          return (
            <div
              key={date.toDateString()}
              onClick={() => {
                if (availabilityStatus !== "unavailable") {
                  onDateSelect(date, spotData?.id);
                }
              }}
              className={`calendar-day ${availabilityStatus}`}
            >
              {date.getDate()}
              {availabilityStatus === "available" &&
                spotData?.maxCollection > 0 && (
                  <span className="spot-count">{spotData.maxCollection}</span>
                )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Calendar;
