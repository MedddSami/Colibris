import React, { useState, useEffect } from "react";
import axios from "axios";
import { getDisplayedPacks, purchasePack } from "../../Api/api1";
import { toast } from "react-toastify";
import "./Packs.css";
import moment from "moment";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Packs = () => {
  const [packs, setPacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false); // New state for login popup
  const [selectedPack, setSelectedPack] = useState(null);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("authToken");
  const navigate = useNavigate();

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

  useEffect(() => {
    const fetchPacks = async () => {
      try {
        const data = await getDisplayedPacks();
        setPacks(data);
        setIsLoading(false);
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error);
        toast.error("Error fetching packs: " + (error.response?.data?.message || error.message));
        setIsLoading(false);
      }
    };

    const fetchUserBookedCollection = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/next-booked-collection`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const { date } = response.data;
        if (date) {
          const parsedDate = moment(date, "DD/MM/YYYY").toDate();
          console.log("Fetched nextCollectionDate:", date, "Parsed:", parsedDate);
          setNextCollectionDate(parsedDate);
        } else {
          setNextCollectionDate(null);
        }
      } catch (error) {
        console.error("Error fetching next booked collection:", error.response?.data || error);
        setError("Failed to load booked collection date.");
      }
    };

    fetchPacks();
    if (token) {
      fetchUserBookedCollection();
    }
  }, [token]);

  const handlePurchase = (pack) => {
    if (!token) {
      setShowLoginPopup(true); // Show login popup instead of redirect
      return;
    }
    setSelectedPack(pack);
    setShowConfirmPopup(true);
    setError(null);
  };

  const handleConfirmPurchase = async () => {
    if (deliveryOption === "custom" && !deliveryDate) {
      setError("Please select a delivery date.");
      return;
    }
    if (deliveryOption === "collection" && !nextCollectionDate) {
      setError("No booked collection date available.");
      return;
    }

    let formattedDeliveryDate;
    if (deliveryOption === "custom") {
      const parsedCustomDate = moment(deliveryDate, "YYYY-MM-DD");
      if (!parsedCustomDate.isValid()) {
        setError("Invalid custom delivery date.");
        return;
      }
      formattedDeliveryDate = parsedCustomDate.format("DD/MM/YYYY");
    } else {
      formattedDeliveryDate = moment(nextCollectionDate).format("DD/MM/YYYY");
    }

    console.log("Sending purchase request with deliveryDate:", formattedDeliveryDate, "Option:", deliveryOption);

    const purchaseData = {
      deliveryOption: deliveryOption || "custom",
      deliveryDate: formattedDeliveryDate,
      location: "none",
    };
    try {
      await purchasePack(selectedPack._id, purchaseData, token);
      setShowConfirmPopup(false);
      toast.success(
        `La demande d'achat pour "${selectedPack.name}" a été envoyée avec succès. Vous gagnerez ${selectedPack.points} points et ${selectedPack.collecteNumber} collectes gratuites.`,
        { autoClose: 3000 }
      );
      setSelectedPack(null);
    } catch (error) {
      console.error("Purchase pack error:", error.response?.data || error);
      toast.error("Error purchasing pack: " + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="packs-container">
      <ToastContainer position="top-right" autoClose={3000} />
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
                    <p className="packs-card-price">{formatCurrency(pack.price)}</p>
                    <p className="packs-card-points">Points à gagner: {pack.points}</p>
                    <p className="packs-card-points">Collectes gratuites: {pack.collecteNumber}</p>
                    <button
                      className="packs-buy-btn"
                      onClick={() => handlePurchase(pack)}
                    >
                      Acheter le paquet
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

      {showConfirmPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h2 className="popup-title">Confirmer l'achat</h2>
            {error && <p className="error-message">{error}</p>}
            <p>
              Etes-vous sur d'acheter "{selectedPack?.name}" pour {formatCurrency(selectedPack?.price)}?
              <br />
              Vous gagnerez {selectedPack?.points} points et {selectedPack?.collecteNumber} collectes gratuites après confirmation.
            </p>
            <div className="article-form-refill">
              <label>
                <input
                  type="radio"
                  value="custom"
                  checked={deliveryOption === "custom"}
                  onChange={() => setDeliveryOption("custom")}
                />
                Date de livraison personnalisée (+7 TND)
              </label>
              {deliveryOption === "custom" && (
                <input
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              )}
              <label>
                <input
                  type="radio"
                  value="collection"
                  checked={deliveryOption === "collection"}
                  onChange={() => setDeliveryOption("collection")}
                  disabled={!nextCollectionDate}
                />
                Prochain jour de collecte (
                {nextCollectionDate
                  ? moment(nextCollectionDate).format("DD/MM/YYYY")
                  : "Aucune collecte réservée"}
                )
              </label>
              <div className="popup-buttons">
                <button
                  className="popup-cancel-btn"
                  onClick={() => {
                    setShowConfirmPopup(false);
                    setError(null);
                  }}
                >
                  Annuler
                </button>
                <button
                  className="popup-confirm-btn"
                  onClick={handleConfirmPurchase}
                  disabled={
                    (deliveryOption === "custom" && !deliveryDate) ||
                    (deliveryOption === "collection" && !nextCollectionDate)
                  }
                >
                  Confirmer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLoginPopup && (
        <div className="popup-overlay">
          <div className="popup-content">
            <h2 className="popup-title">Connexion Requise</h2>
            <p>
              Vous devez être connecté pour acheter un pack. Veuillez vous connecter à votre compte pour continuer.
            </p>
            <div className="popup-buttons">
              <button
                className="popup-cancel-btn"
                onClick={() => setShowLoginPopup(false)}
              >
                Annuler
              </button>
              <button
                className="popup-confirm-btn"
                onClick={() => navigate("/login")}
              >
                Se connecter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Packs;