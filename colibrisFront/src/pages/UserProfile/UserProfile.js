import React, { useState, useEffect } from "react";
import SideBar from "../../Components/SideBar/SideBar";
import Appointment from "../../Components/Appointment";
import ProfileCard from "../../pages/ProfileCard/ProfileCard";
import EditProfile from "../../pages/EditProfile/EditProfile";
import ChangePassword from "../../pages/ChangePassword/ChangePassword";
import "./UserProfile.css";

function UserProfile() {
  const [selectedContent, setSelectedContent] = useState("Profile");
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth > 1024);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const renderContent = () => {
    switch (selectedContent) {
      case "Profile":
        return <ProfileCard onEditProfile={() => setSelectedContent("EditProfile")} onChangePassword={() => setSelectedContent("ChangePassword")} />;
      case "EditProfile":
        return <EditProfile onBack={() => setSelectedContent("Profile")} />;
      case "ChangePassword":
        return <ChangePassword onBack={() => setSelectedContent("Profile")} />;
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
      <button className="sidebar-toggle" onClick={toggleSidebar}>
        {isSidebarOpen ? "✕" : "☰"}
      </button>

      <div className={`sidebar-container ${isSidebarOpen ? "open" : ""}`}>
        <SideBar
          onSelect={(option) => {
            setSelectedContent(option);
            if (window.innerWidth <= 1024) setIsSidebarOpen(false);
          }}
        />
      </div>

      <div className="content">{renderContent()}</div>
    </div>
  );
}

export default UserProfile;
