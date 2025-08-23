import React, { useState } from "react";
import "./Utilisateur.css";
import ProfileHeader from "../../Components/dashboardUtilisateur/ProfileHeader";
import NavigationCircle from "../../Components/dashboardUtilisateur/NavigationCircle";
import UserInfo from "../../Components/dashboardUtilisateur/UserInfo";
import UpcomingAppointments from "../../Components/dashboardUtilisateur/UpcomingAppointments";
import AppointmentHistory from "../../Components/dashboardUtilisateur/AppointmentHistroy";
import PurchaseHistory from "../../Components/dashboardUtilisateur/PurchaseHistory";
import PackPurchaseHistory from "../../Components/dashboardUtilisateur/PackPurchaseHistory";
import UserAccessDenied from "../../Components/UserAccessDenied/UserAccessDenied";
import {
  FaUser,
  FaCalendarAlt,
  FaHistory,
  FaShoppingBag,
  FaBox,
  FaPlusCircle,
  FaStore,
  FaGift,
} from "react-icons/fa";
import { Link } from "react-router-dom";

function Utilisateur() {
  const [activeView, setActiveView] = useState("profile");
  const [user, setUser] = useState({
    name: "Jean Dupont",
    profileImage: "https://randomuser.me/api/portraits/men/1.jpg",
    status: "En ligne",
    points: 1250,
    upcomingAppointments: 3,
    pastAppointments: 7,
  });

  const token = localStorage.getItem("authToken");

  const renderView = () => {
    switch (activeView) {
      case "profile":
        return <UserInfo user={user} setUser={setUser} />;
      case "upcoming":
        return <UpcomingAppointments />;
      case "history":
        return <AppointmentHistory />;
      case "purchases":
        return <PurchaseHistory user={user} />;
      case "pack-purchases":
        return <PackPurchaseHistory user={user} />;
      default:
        return <UserInfo user={user} setUser={setUser} />;
    }
  };

  if (!token) {
    return <UserAccessDenied />;
  }

  return (
    <div className="app-container">
      <ProfileHeader user={user} />

      <div className="cta-buttons">
        <Link to="/particulier" className="cta-btn cta-reserve">
          <FaPlusCircle className="cta-icon" />
          Réserver une collecte
        </Link>
        <Link to="/shop" className="cta-btn cta-shop">
          <FaStore className="cta-icon" />
          Visiter notre boutique
        </Link>
        <Link to="/packs" className="cta-btn cta-subscription">
          <FaGift className="cta-icon" />
          Acheter un abonnement
        </Link>
      </div>

      <div className="navigation-circles">
        <NavigationCircle
          icon={<FaUser size={24} />}
          label="Profil"
          active={activeView === "profile"}
          onClick={() => setActiveView("profile")}
        />
        <NavigationCircle
          icon={<FaCalendarAlt size={24} />}
          label="À venir"
          count={user.upcomingAppointments}
          active={activeView === "upcoming"}
          onClick={() => setActiveView("upcoming")}
        />
        <NavigationCircle
          icon={<FaHistory size={24} />}
          label="Historique"
          count={user.pastAppointments}
          active={activeView === "history"}
          onClick={() => setActiveView("history")}
        />
        <NavigationCircle
          icon={<FaShoppingBag size={24} />}
          label="Achats"
          active={activeView === "purchases"}
          onClick={() => setActiveView("purchases")}
        />
        <NavigationCircle
          icon={<FaBox size={24} />}
          label="Abonnements"
          active={activeView === "pack-purchases"}
          onClick={() => setActiveView("pack-purchases")}
        />
      </div>

      <div className="content-view">{renderView()}</div>
    </div>
  );
}

export default Utilisateur;
