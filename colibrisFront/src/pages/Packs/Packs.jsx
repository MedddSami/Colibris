import React, { useState, useEffect } from "react";
import { getDisplayedPacks, purchasePack } from "../../Api/api1";
import { toast } from "react-toastify";
import "./Packs.css";

const BACKEND_URL = "http://localhost:5001";

const Packs = () => {
  const [packs, setPacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [selectedPack, setSelectedPack] = useState(null);
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchPacks = async () => {
      try {
        const data = await getDisplayedPacks();
        setPacks(data);
        setIsLoading(false);
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error.message);
        toast.error("Error fetching packs: " + (error.response?.data?.message || error.message));
        setIsLoading(false);
      }
    };
    fetchPacks();
  }, []);

  const handlePurchase = (pack) => {
    if (!token) {
      toast.error("Please log in to purchase a pack!");
      window.location.href = "/login";
      return;
    }
    setSelectedPack(pack);
    setShowConfirmPopup(true);
  };

  const confirmPurchase = async () => {
    try {
      await purchasePack(selectedPack._id, token);
      setShowConfirmPopup(false);
      setShowSuccessPopup(true);
    } catch (error) {
      console.error("Purchase pack error:", error.response?.data || error.message);
      toast.error("Error purchasing pack: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="packs-container">
      <div className="packs-hero">
        <h1 className="packs-title">Nos Packs</h1>
        <p className="packs-subtitle">
          Découvrez nos packs exclusifs pour accéder à nos boutiques
        </p>
      </div>

      <div className="packs-content">
        <div className="packs-products">
          {isLoading ? (
            Array(3)
              .fill(0)
              .map((_, index) => (
                <div key={`skeleton-${index}`} className="packs-card skeleton">
                  <div className="skeleton-image"></div>
                  <div className="skeleton-content">
                    <div className="skeleton-title"></div>
                    <div className="skeleton-text"></div>
                    <div className="skeleton-price"></div>
                  </div>
                </div>
              ))
          ) : packs.length > 0 ? (
            packs.map((pack) => (
              <div key={pack._id} className="packs-card">
                <div className="packs-card-inner">
                  <img
                    src={pack.photo ? `${BACKEND_URL}${pack.photo}` : "/default-image.jpg"}
                    alt={pack.name}
                    className="packs-card-image"
                  />
                  <div className="packs-card-content">
                    <h3 className="packs-card-title">{pack.name}</h3>
                    <p className="packs-card-description">{pack.description}</p>
                    <p className="packs-card-price">
                      {pack.price.toFixed(2)} Dt
                    </p>
                    <p className="packs-card-points">Points: {pack.points}</p>
                    <button
                      className="packs-buy-btn"
                      onClick={() => handlePurchase(pack)}
                    >
                      Buy Pack
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <p>No packs available at the moment.</p>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Popup */}
      {showConfirmPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h2 className="popup-title">Confirm Purchase</h2>
            <p>
              Are you sure you want to purchase the "{selectedPack?.name}" pack for {selectedPack?.price.toFixed(2)} Dt?
            </p>
            <div className="popup-buttons">
              <button
                className="popup-cancel-btn"
                onClick={() => setShowConfirmPopup(false)}
              >
                Cancel
              </button>
              <button
                className="popup-confirm-btn"
                onClick={confirmPurchase}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h2 className="popup-title">Purchase Requested</h2>
            <p>
              Your purchase request for the "{selectedPack?.name}" pack has been submitted.
              An admin will grant you access after payment confirmation.
            </p>
            <div className="popup-buttons">
              <button
                className="popup-confirm-btn"
                onClick={() => setShowSuccessPopup(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Packs;