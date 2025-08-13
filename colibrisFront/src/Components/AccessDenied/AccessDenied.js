import React from "react";
import { useNavigate } from "react-router-dom";
import "./AccessDenied.css";

const AccessDenied = ({ shopType }) => {
  const navigate = useNavigate();

  return (
    <div className="access-denied-container">
      <div className="access-denied-hero">
        <h1 className="access-denied-title">
          Accès à{" "}
          {shopType === "refill" ? "Refill - Nos Liquides" : "Nos Produits"}
        </h1>
        <p className="access-denied-subtitle">
          Pour accéder à notre{" "}
          {shopType === "refill" ? "boutique de produits liquides" : "boutique"}
          , veuillez acheter un pack ou réserver une collecte.
        </p>
      </div>
      <div className="access-denied-actions">
        <button
          className="access-denied-btn"
          onClick={() => navigate("/packs")}
        >
          Acheter un Pack
        </button>
        <button
          className="access-denied-btn"
          onClick={() => navigate("/particulier")}
        >
          Réserver une Collecte
        </button>
      </div>
    </div>
  );
};

export default AccessDenied;
