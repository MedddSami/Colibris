import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Actions.css";
import { Heart, Gift } from "lucide-react";
import { toast } from "react-toastify"; // Only import toast

const Actions = () => {
  const [actions, setActions] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [showDonateModal, setShowDonateModal] = useState(null);
  const [donationAmount, setDonationAmount] = useState("");
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const response = await axios.get("http://localhost:5001/user/actions", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setActions(response.data.actions);
        setError(null);
      } catch (error) {
        console.error("Failed to fetch actions:", error);
        setError(error.response?.data?.message || "Failed to load actions.");
      }
    };

    const fetchUser = async () => {
      try {
        const response = await axios.get("http://localhost:5001/user", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(response.data);
      } catch (error) {
        console.error("Failed to fetch user:", error);
        setError(error.response?.data?.msg || "Failed to load user data.");
      }
    };

    fetchActions();
    fetchUser();
  }, [token]);

  const handleDonate = async (actionId) => {
    if (
      !donationAmount ||
      isNaN(donationAmount) ||
      parseInt(donationAmount) <= 0
    ) {
      toast.error("Please enter a valid donation amount.");
      return;
    }

    if (parseInt(donationAmount) > user.points) {
      toast.error("You do not have enough points.");
      return;
    }

    try {
      console.log("Sending donation request with token:", token); // Debug log
      const response = await axios.post(
        `http://localhost:5001/user/actions/${actionId}/donate`,
        { points: parseInt(donationAmount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActions((prev) =>
        prev.map((action) =>
          action._id === actionId
            ? {
                ...action,
                currentPoints: action.currentPoints + parseInt(donationAmount),
              }
            : action
        )
      );
      setUser((prev) => ({
        ...prev,
        points: prev.points - parseInt(donationAmount),
      }));
      setDonationAmount("");
      setShowDonateModal(null);
      toast.success("Donation successful!");
    } catch (error) {
      console.error("Error donating points:", error);
      toast.error(error.response?.data?.message || "Failed to donate points.");
    }
  };

  return (
    <div className="actions-main-container">
      <div className="actions-page-header">
        <h1 className="actions-page-title">
          <Heart className="header-icon" /> Actions de Solidarité
        </h1>
        <p className="actions-page-subtitle">
          Contribuez à des causes importantes avec vos points !
          {user && (
            <span className="user-points"> Vos points : {user.points}</span>
          )}
        </p>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="actions-content">
        {actions.length === 0 && (
          <div className="no-actions">
            Aucune action disponible pour le moment.
          </div>
        )}
        {actions.map((action) => (
          <div key={action._id} className="action-card">
            <h3 className="action-title">{action.title}</h3>
            <p className="action-description">{action.description}</p>
            <div className="action-progress">
              <div className="progress-bar-container">
                <div
                  className="progress-bar"
                  style={{
                    width: `${
                      (action.currentPoints / action.targetPoints) * 100
                    }%`,
                  }}
                />
                <span>
                  {((action.currentPoints / action.targetPoints) * 100).toFixed(
                    0
                  )}
                  %
                </span>
              </div>
              <p>
                {action.currentPoints} / {action.targetPoints} points
              </p>
            </div>
            <p className="action-deadline">
              Date limite : {new Date(action.deadline).toLocaleDateString()}
            </p>
            <p className={`action-status status-${action.status}`}>
              Statut :{" "}
              {action.status === "active"
                ? "Active"
                : action.status === "completed"
                ? "Complétée"
                : "Expirée"}
            </p>
            {action.status === "active" && (
              <button
                className="donate-btn"
                onClick={() => setShowDonateModal(action._id)}
                disabled={!user || user.points <= 0}
              >
                <Gift size={18} /> Faire un Don
              </button>
            )}
          </div>
        ))}
      </div>

      {showDonateModal && (
        <div className="donate-modal">
          <div className="modal-content">
            <h3>Faire un Don</h3>
            <p>Points disponibles : {user?.points || 0}</p>
            <input
              type="number"
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              placeholder="Entrez le nombre de points"
              min="1"
              className="donation-input"
            />
            <div className="modal-buttons">
              <button
                className="submit-btn"
                onClick={() => handleDonate(showDonateModal)}
              >
                Confirmer
              </button>
              <button
                className="cancel-btn"
                onClick={() => {
                  setShowDonateModal(null);
                  setDonationAmount("");
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Actions;
