import React from "react";
import "./SideBar.css"; // Add styles for the sidebar

function SideBar({ onSelect }) {
  return (
    <div className="sidebar">
      <ul className="sidebar-menu">
        <li onClick={() => onSelect("Profile")}>
          <i className="fa fa-tachometer" aria-hidden="true"></i> Profile
        </li>
        <li onClick={() => onSelect("Rendez-vous")}>
          <i className="fa fa-calendar" aria-hidden="true"></i> Mes Rendez-vous
        </li>
        <li onClick={() => onSelect("Achats")}>
          <i className="fa fa-history" aria-hidden="true"></i> Mes Achats
        </li>
      </ul>
    </div>
  );
}

export default SideBar;
