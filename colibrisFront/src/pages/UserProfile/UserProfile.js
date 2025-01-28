import React, { useState } from "react";
import SideBar from "../../Components/SideBar/SideBar";
import Appointment from "../../Components/Appointment";
import ProfileCard from "../../pages/ProfileCard/ProfileCard";
import "./UserProfile.css";
import { useNavigate } from "react-router-dom";

function UserProfile() {
  const [selectedContent, setSelectedContent] = useState("Dashboard");
  const navigate = useNavigate();

  const renderContent = () => {
    switch (selectedContent) {
      case "Profile":
        return <ProfileCard />;
      case "Rendez-vous":
        return <Appointment />;
      case "Achat":
        return <h1>Check your Achat here</h1>;
      default:
        return <h1>Select an option from the Sidebar</h1>;
    }
  };

  return (
    <div className="main-container">
      <SideBar onSelect={(option) => setSelectedContent(option)} />
      <div className="content">{renderContent()}</div>
    </div>
  );
}

export default UserProfile;
