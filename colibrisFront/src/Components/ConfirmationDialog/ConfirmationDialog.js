import React from "react";
import "./ConfirmationDialog.css";

function ConfirmationDialog({ date, collectionId, onConfirm, onCancel }) {
  const formatDate = (date) => {
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
  };

  return (
    <div className="dialog-overlay">
      <div className="dialog-content">
        <div className="dialog-header">
          <h3>Confirmer la réservation</h3>
          <button onClick={onCancel} className="dialog-close">
            &times;
          </button>
        </div>

        <div className="dialog-message">
          <p>Êtes-vous sûr de vouloir réserver une place pour :</p>
          <p>
            <strong>{formatDate(date)}</strong>
          </p>
        </div>

        <div className="dialog-actions">
          <button onClick={onCancel} className="button button-secondary">
            Annuler
          </button>
          <button onClick={onConfirm} className="button button-primary">
            Confirmer la réservation
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationDialog;
