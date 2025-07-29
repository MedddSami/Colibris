import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import "./RefillCart.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GiLeafSwirl } from "react-icons/gi";

const BACKEND_URL = "http://localhost:5001";

const RefillCart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDetailsPopup, setShowDetailsPopup] = useState(false);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [showNavigationPopup, setShowNavigationPopup] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("money");
  const [pointsToUse, setPointsToUse] = useState(0);
  const [userPoints, setUserPoints] = useState(0);
  const [userCO2Saved, setUserCO2Saved] = useState(0);
  const navigate = useNavigate();
  const authToken = localStorage.getItem("authToken");

  const getPriceMultiplier = (volume) => {
    switch (volume) {
      case "2L":
        return 2;
      case "5L":
        return 5;
      case "1L":
      default:
        return 1;
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

  const formatNumber = (value) =>
    new Intl.NumberFormat("fr-TN", { maximumFractionDigits: 2 }).format(
      isNaN(value) ? 0 : value
    );

  useEffect(() => {
    const fetchCart = async () => {
      try {
        if (!authToken) {
          throw new Error("Please log in to view your cart");
        }
        const response = await axios.get(`${BACKEND_URL}/refill-cart`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const validItems = response.data.items
          .filter((item) => item.article && item.article.prix !== undefined)
          .map((item) => ({
            ...item,
            article: {
              ...item.article,
              CO2: item.article.CO2_refill || 0,
            },
            CO2:
              item.CO2_refill ||
              item.article.CO2_refill * getPriceMultiplier(item.volume) ||
              0,
          }));
        setProductCartItem(validItems);
      } catch (err) {
        console.error("Error fetching refill cart:", err);
        setError(err.response?.data?.message || "Failed to load refill cart.");
      } finally {
        setLoading(false);
      }
    };

    const fetchUserBookedCollection = async () => {
      try {
        const response = await axios.get(
          `${BACKEND_URL}/next-booked-collection`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        const { date } = response.data;
        if (date) {
          const parsedDate = moment(date, "DD/MM/YYYY").toDate();
          console.log(
            "Fetched nextCollectionDate:",
            date,
            "Parsed:",
            parsedDate
          );
          setNextCollectionDate(parsedDate);
        } else {
          setNextCollectionDate(null);
        }
      } catch (error) {
        console.error("Error fetching next booked collection:", error);
        setError("Failed to load booked collection date.");
      }
    };

    const fetchUserPoints = async () => {
      try {
        const response = await axios.get(`${BACKEND_URL}/orders/points`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setUserPoints(response.data.points || 0);
        setUserCO2Saved(response.data.CO2Saved || 0);
      } catch (error) {
        console.error("Error fetching user points:", error);
        setError("Failed to load user points.");
      }
    };

    fetchCart();
    if (authToken) {
      fetchUserBookedCollection();
      fetchUserPoints();
    }
  }, [authToken]);

  const handleRemove = async (id) => {
    try {
      await axios.delete(`${BACKEND_URL}/refill-cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article._id !== id)
      );
      setError(null);
      toast.success("Article supprimé du panier !");
    } catch (error) {
      console.error("Error removing item from refill cart:", error);
      setError(error.response?.data?.message || "Failed to remove item.");
      toast.error(error.response?.data?.message || "Failed to remove item.");
    }
  };

  const handleIncrease = async (id, volume) => {
    try {
      const item = productCartItem.find(
        (p) => p.article._id === id && p.volume === volume
      );
      if (!item) throw new Error("Item not found in cart");

      if (item.article.stock < item.quantity + 1) {
        setError(`Insufficient stock for ${item.article.nom} (${volume}).`);
        toast.error(`Insufficient stock for ${item.article.nom} (${volume}).`);
        return;
      }

      const newQuantity = item.quantity + 1;
      const multiplier = getPriceMultiplier(volume);
      const adjustedPrice = item.article.prix * multiplier;
      const adjustedCO2 = item.article.CO2 * multiplier;

      setProductCartItem((prev) =>
        prev.map((p) =>
          p.article._id === id && p.volume === volume
            ? { ...p, quantity: newQuantity, CO2: adjustedCO2 }
            : p
        )
      );
      setError(null);

      await axios.put(
        `${BACKEND_URL}/refill-cart/update`,
        {
          articleId: id,
          quantity: newQuantity,
          volume,
          price: adjustedPrice,
          CO2: adjustedCO2,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      toast.success("Quantité mise à jour !");
    } catch (error) {
      console.error("Error updating refill cart quantity:", error);
      setError(error.response?.data?.message || "Failed to update quantity.");
      toast.error(
        error.response?.data?.message || "Failed to update quantity."
      );
    }
  };

  const handleDecrease = async (id, volume) => {
    try {
      const item = productCartItem.find(
        (p) => p.article._id === id && p.volume === volume
      );
      if (!item || item.quantity <= 1) return;

      const newQuantity = item.quantity - 1;
      const multiplier = getPriceMultiplier(volume);
      const adjustedPrice = item.article.prix * multiplier;
      const adjustedCO2 = item.article.CO2 * multiplier;

      setProductCartItem((prev) =>
        prev.map((p) =>
          p.article._id === id && p.volume === volume
            ? { ...p, quantity: newQuantity, CO2: adjustedCO2 }
            : p
        )
      );
      setError(null);

      await axios.put(
        `${BACKEND_URL}/refill-cart/update`,
        {
          articleId: id,
          quantity: newQuantity,
          volume,
          price: adjustedPrice,
          CO2: adjustedCO2,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      toast.success("Quantité mise à jour !");
    } catch (error) {
      console.error("Error updating refill cart quantity:", error);
      setError(error.response?.data?.message || "Failed to update quantity.");
      toast.error(
        error.response?.data?.message || "Failed to update quantity."
      );
    }
  };

  const handleCheckout = () => {
    setShowDetailsPopup(true);
  };

  const handleConfirmDetails = () => {
    setShowDetailsPopup(false);
    setShowDeliveryPopup(true);
  };

  const handleConfirmCheckout = async () => {
    try {
      if (paymentMethod === "points" && userPoints < totalPointsRequired) {
        setError("Points insuffisants pour compléter cette commande.");
        toast.error("Points insuffisants pour compléter cette commande.");
        return;
      }

      if (paymentMethod === "hybrid" && pointsToUse > userPoints) {
        setError("Les points à utiliser dépassent les points disponibles.");
        toast.error("Les points à utiliser dépassent les points disponibles.");
        return;
      }

      if (deliveryOption === "custom" && !deliveryDate) {
        setError("Veuillez sélectionner une date de livraison.");
        toast.error("Veuillez sélectionner une date de livraison.");
        return;
      }
      if (deliveryOption === "collection" && !nextCollectionDate) {
        setError("Aucune date de collecte réservée disponible.");
        toast.error("Aucune date de collecte réservée disponible.");
        return;
      }

      let formattedDeliveryDate;
      if (deliveryOption === "custom") {
        const parsedCustomDate = moment(deliveryDate, "YYYY-MM-DD");
        if (!parsedCustomDate.isValid()) {
          setError("Date de livraison personnalisée invalide.");
          toast.error("Date de livraison personnalisée invalide.");
          return;
        }
        formattedDeliveryDate = parsedCustomDate.format("DD/MM/YYYY");
      } else {
        formattedDeliveryDate = moment(nextCollectionDate).format("DD/MM/YYYY");
      }

      console.log(
        "Sending order with deliveryDate:",
        formattedDeliveryDate,
        "Option:",
        deliveryOption
      );

      const items = productCartItem.map((product) => ({
        articleId: product.article._id,
        quantity: product.quantity,
        volume: product.volume,
        price: product.article.prix * getPriceMultiplier(product.volume),
        CO2: product.CO2,
      }));

      const response = await axios.post(
        `${BACKEND_URL}/orders/create`,
        {
          items,
          deliveryOption,
          deliveryDate: formattedDeliveryDate,
          usePoints: paymentMethod === "points",
          pointsToUse: paymentMethod === "hybrid" ? pointsToUse : 0,
          type: "refill",
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (response.status === 201) {
        // Clear backend cart
        await axios.delete(`${BACKEND_URL}/refill-cart/clear-cart`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setProductCartItem([]);
        setShowDeliveryPopup(false);
        setShowNavigationPopup(true);
        setPaymentMethod("money");
        setPointsToUse(0);
        setError(null);
        toast.success("Commande passée avec succès !");
      }
    } catch (error) {
      console.error("Error creating refill order:", error);
      setError(error.response?.data?.message || "Échec de la commande.");
      toast.error(error.response?.data?.message || "Échec de la commande.");
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const basePrice = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    const multiplier = getPriceMultiplier(product.volume);
    return acc + basePrice * quantity * multiplier;
  }, 0);

  const totalPointsRequired = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  const totalCO2Saved = productCartItem.reduce((acc, product) => {
    const CO2 = product.CO2 ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + CO2 * quantity;
  }, 0);

  const pointsValue = pointsToUse * 0.1;
  const adjustedTotal =
    paymentMethod === "hybrid" ? finalTotal - pointsValue : finalTotal;

  if (loading) return <p>Loading refill cart...</p>;
  if (error && productCartItem.length === 0)
    return <p className="error-message-refill">{error}</p>;

  return (
    <div className="cart-container-refill">
      <h2 className="cart-title-refill">Vos articles de recharge</h2>
      <div className="user-points-highlight">
        Vos points: <span>{formatNumber(userPoints)}</span>
      </div>
      <div className="user-points-highlight">
        CO2 Économisé: <span>{formatNumber(userCO2Saved)}</span> kg{" "}
        <GiLeafSwirl style={{ marginLeft: "5px", color: "#39a848" }} />
      </div>
      {error && <p className="error-message-refill">{error}</p>}
      <div className="cart-table-refill">
        {productCartItem.length === 0 ? (
          <p>Votre panier de recharge est vide.</p>
        ) : (
          productCartItem.map((product) => {
            const imageUrl = product.article?.photo
              ? `${BACKEND_URL}${product.article.photo}`
              : "/placeholder.svg";
            const basePrice = product.article?.prix ?? 0;
            const multiplier = getPriceMultiplier(product.volume);
            const total = basePrice * (product.quantity ?? 0) * multiplier;

            return (
              <div
                className="cart-product-row-refill"
                key={`${product.article._id}-${product.volume}`}
              >
                <div className="cart-product-refill">
                  <img
                    src={imageUrl}
                    alt={product.article?.nom || "Product"}
                    className="cart-product-image-refill"
                  />
                  <div>
                    <p className="cart-product-name-refill">
                      {product.article?.nom || "Unknown Product"} (
                      {product.volume || "1L"})
                    </p>
                    <button
                      className="cart-product-remove-refill"
                      onClick={() => handleRemove(product.article._id)}
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
                <p className="cart-product-price-refill">
                  {formatCurrency(basePrice * multiplier)}
                </p>
                <div className="cart-product-quantity-refill">
                  <div className="quantity-control-refill">
                    <button
                      onClick={() =>
                        handleDecrease(product.article._id, product.volume)
                      }
                      disabled={product.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{product.quantity || 0}</span>
                    <button
                      onClick={() =>
                        handleIncrease(product.article._id, product.volume)
                      }
                      disabled={product.article.stock < product.quantity + 1}
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="cart-product-total-refill">
                  {formatCurrency(total)}
                </p>
                <p className="cart-product-points-refill">
                  {formatNumber(product.article?.points || 0)} points
                </p>
                <p className="cart-product-co2-refill">
                  {formatNumber(product.CO2 || 0)} kg CO2
                </p>
              </div>
            );
          })
        )}

        <div className="cart-final-total-refill">
          <span>Total final:</span>
          <span>{formatCurrency(adjustedTotal)}</span>
        </div>
        <div className="cart-final-total-refill">
          <span>Total des points à payer:</span>
          <span>{formatNumber(totalPointsRequired)}</span>
        </div>
        <div className="cart-final-total-refill">
          <span>Total CO2 Économisé:</span>
          <span>
            {formatNumber(totalCO2Saved)} kg{" "}
            <GiLeafSwirl style={{ marginLeft: "5px", color: "#39a848" }} />
          </span>
        </div>
        <div className="cart-summary-refill">
          <button
            className="checkout-button-refill"
            onClick={handleCheckout}
            disabled={productCartItem.length === 0}
          >
            Check-out
          </button>
        </div>
      </div>

      {showDetailsPopup && (
        <div className="modal-refill">
          <div className="modal-content-refill">
            <h2>Détails de la commande</h2>
            <div className="order-details">
              <h3>Articles</h3>
              {productCartItem.map((product) => (
                <div
                  key={`${product.article._id}-${product.volume}`}
                  className="order-item"
                >
                  <p>
                    {product.article.nom} ({product.volume}) x{" "}
                    {product.quantity} -{" "}
                    {formatCurrency(
                      (product.article?.prix ?? 0) *
                        getPriceMultiplier(product.volume) *
                        product.quantity
                    )}{" "}
                    ({formatNumber(product.article?.points ?? 0)} points,{" "}
                    {formatNumber(product.CO2 || 0)} kg CO2)
                  </p>
                </div>
              ))}
              <p>
                <strong>Total des points à payer:</strong>{" "}
                {formatNumber(totalPointsRequired)}
              </p>
              <p>
                <strong>Total CO2 Économisé:</strong>{" "}
                {formatNumber(totalCO2Saved)} kg
              </p>
              <p>
                <strong>Paiement:</strong>{" "}
                {paymentMethod === "money"
                  ? "Argent"
                  : paymentMethod === "points"
                  ? "Points"
                  : `Hybride (${pointsToUse} points + ${formatCurrency(
                      adjustedTotal
                    )})`}
              </p>
              <p>
                <strong>Total:</strong> {formatCurrency(adjustedTotal)}
              </p>
            </div>
            <div className="action-buttons-refill">
              <button
                className="submit-btn-refill"
                onClick={handleConfirmDetails}
              >
                Confirmer les détails
              </button>
              <button
                className="close-btn-refill"
                onClick={() => {
                  setShowDetailsPopup(false);
                  setError(null);
                }}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeliveryPopup && (
        <div className="modal-refill">
          <div className="modal-content-refill">
            <h2>Choisir les options de la commande</h2>
            {error && <p className="error-message-refill">{error}</p>}
            <div className="article-form-refill">
              <label>
                <input
                  type="radio"
                  value="money"
                  checked={paymentMethod === "money"}
                  onChange={() => {
                    setPaymentMethod("money");
                    setPointsToUse(0);
                  }}
                />
                Payer avec argent
              </label>
              <label>
                <input
                  type="radio"
                  value="points"
                  checked={paymentMethod === "points"}
                  onChange={() => {
                    setPaymentMethod("points");
                    setPointsToUse(0);
                  }}
                  disabled={userPoints < totalPointsRequired}
                />
                Payer avec points ({formatNumber(totalPointsRequired)} à payer,{" "}
                {formatNumber(userPoints)} valables)
              </label>
              <label>
                <input
                  type="radio"
                  value="hybrid"
                  checked={paymentMethod === "hybrid"}
                  onChange={() => {
                    setPaymentMethod("hybrid");
                    setPointsToUse(0);
                  }}
                />
                Payer avec points et argent
              </label>
              {paymentMethod === "hybrid" && (
                <input
                  type="number"
                  value={pointsToUse}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 0;
                    if (value <= userPoints && value >= 0) {
                      setPointsToUse(value);
                    } else if (value > userPoints) {
                      setPointsToUse(userPoints);
                    }
                  }}
                  min="0"
                  max={userPoints}
                  placeholder="Points à utiliser"
                  className="points-input-refill"
                />
              )}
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
                  : "Pas de collecte disponible"}
                )
              </label>
              <div className="action-buttons-refill">
                <button
                  className="submit-btn-refill"
                  onClick={handleConfirmCheckout}
                  disabled={
                    (deliveryOption === "custom" && !deliveryDate) ||
                    (deliveryOption === "collection" && !nextCollectionDate) ||
                    (paymentMethod === "points" &&
                      userPoints < totalPointsRequired) ||
                    (paymentMethod === "hybrid" && pointsToUse > userPoints)
                  }
                >
                  Confirmer
                </button>
                <button
                  className="close-btn-refill"
                  onClick={() => {
                    setShowDeliveryPopup(false);
                    setError(null);
                    setPaymentMethod("money");
                    setPointsToUse(0);
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showNavigationPopup && (
        <div className="modal-refill">
          <div className="modal-content-refill">
            <h2>Commande confirmée</h2>
            <p>
              Votre commande a été passée avec succès ! Où voulez-vous aller ?
            </p>
            <div className="action-buttons-refill">
              <button
                className="submit-btn-refill"
                onClick={() => navigate("/refill-shop")}
              >
                Retour à la boutique de recharge
              </button>
              <button
                className="submit-btn-refill"
                onClick={() => navigate("/calendar")}
              >
                Réserver une collecte
              </button>
              <button
                className="close-btn-refill"
                onClick={() => setShowNavigationPopup(false)}
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default RefillCart;
