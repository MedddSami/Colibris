import React from "react";
import { useNavigate } from "react-router-dom";
import "./UserAccessDenied.css";

const UserAccessDenied = () => {
  const navigate = useNavigate();

  return (
    <div className="access-denied-container">
      <div className="access-denied-hero">
        <h1 className="access-denied-title">Accès au Profil Refusé</h1>
        <p className="access-denied-subtitle">
          Pour accéder à votre profil utilisateur, veuillez vous connecter.
        </p>
      </div>
      <div className="access-denied-actions">
        <button
          className="access-denied-btn"
          onClick={() => navigate("/login")}
        >
          Se Connecter
        </button>
      </div>
    </div>
  );
};

export default UserAccessDenied;
