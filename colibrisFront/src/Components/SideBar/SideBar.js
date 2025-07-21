import React, { useState } from "react";
import "./SideBar.css";

function SideBar({ onSelect }) {
  const [activeItem, setActiveItem] = useState("Profile");

  const handleClick = (item) => {
    setActiveItem(item);
    onSelect(item);
  };

  const menuItems = [
    { name: "Profile", icon: "fa-user" },
    { name: "Rendez-vous", icon: "fa-calendar-alt" },
    { name: "Achats", icon: "fa-shopping-bag" },
  ];

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h3>Mon Espace</h3>
      </div>
      <ul className="sidebar-menu">
        {menuItems.map((item) => (
          <li
            key={item.name}
            className={activeItem === item.name ? "active" : ""}
            onClick={() => handleClick(item.name)}
          >
            <i className={`fas ${item.icon}`}></i>
            <span>{item.name}</span>
          </li>
        ))}
      </ul>
      <div className="sidebar-footer">
        <div className="user-profile">
          <i className="fas fa-user-circle"></i>
        </div>
      </div>
    </div>
  );
}

export default SideBar;
