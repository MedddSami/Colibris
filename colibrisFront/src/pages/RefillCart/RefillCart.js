import React, { useState, useEffect } from "react";
import axios from "axios";
import moment from "moment";
import "./RefillCart.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BACKEND_URL = "http://localhost:5001";

const RefillCart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [usePoints, setUsePoints] = useState(false);
  const [userPoints, setUserPoints] = useState(0);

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
        const authToken = localStorage.getItem("authToken");
        if (!authToken) {
          throw new Error("Please log in to view your cart");
        }
        const response = await axios.get(`${BACKEND_URL}/refill-cart`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const validItems = response.data.items.filter(
          (item) => item.article && item.article.prix !== undefined
        );
        setProductCartItem(validItems);
      } catch (err) {
        console.error("Error fetching refill cart:", err);
        setError(err.response?.data?.message || "Failed to load refill cart.");
      } finally {
        setLoading(false);
      }
    };

    const fetchAvailableCollections = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(
          `${BACKEND_URL}/available-collections`,
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
        const collections = response.data;
        if (collections && collections.length > 0) {
          const dates = collections
            .map((col) => moment(col.date, "DD/MM/YYYY").toDate())
            .filter((d) => d && !isNaN(d.getTime()) && d > new Date())
            .sort((a, b) => a - b);
          if (dates.length > 0) {
            setNextCollectionDate(dates[0]);
          } else {
            setNextCollectionDate(null);
          }
        } else {
          setNextCollectionDate(null);
        }
      } catch (error) {
        console.error("Error fetching available collections:", error);
        setError("Failed to load collection dates.");
      }
    };

    const fetchUserPoints = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(`${BACKEND_URL}/orders/points`, {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setUserPoints(response.data.points || 0);
      } catch (error) {
        console.error("Error fetching user points:", error);
        setError("Failed to load user points.");
      }
    };

    fetchCart();
    fetchAvailableCollections();
    fetchUserPoints();
  }, []);

  const handleRemove = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const response = await axios.delete(
        `${BACKEND_URL}/refill-cart/remove/${id}`,
        {
          headers: { Authorization: `Bearer ${authToken}` },
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to remove item from refill cart"
        );
      }
      setProductCartItem(
        productCartItem.filter((product) => product.article._id !== id)
      );
      setError(null);
    } catch (error) {
      console.error("Error removing item from refill cart:", error);
      setError("Failed to remove item: " + error.message);
    }
  };

  const handleIncrease = async (id, volume) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const item = productCartItem.find(
        (p) => p.article._id === id && p.volume === volume
      );
      if (!item) throw new Error("Item not found in cart");

      if (item.article.stock < item.quantity + 1) {
        setError(`Insufficient stock for ${item.article.nom} (${volume}).`);
        return;
      }

      const newQuantity = item.quantity + 1;
      const multiplier = getPriceMultiplier(volume);
      const adjustedPrice = item.article.prix * multiplier;

      setProductCartItem((prev) =>
        prev.map((p) =>
          p.article._id === id && p.volume === volume
            ? { ...p, quantity: newQuantity }
            : p
        )
      );
      setError(null);

      const response = await axios.put(
        `${BACKEND_URL}/refill-cart/update`,
        {
          articleId: id,
          quantity: newQuantity,
          volume,
          price: adjustedPrice,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (!response.status === 200) {
        setProductCartItem((prev) =>
          prev.map((p) =>
            p.article._id === id && p.volume === volume
              ? { ...p, quantity: item.quantity }
              : p
          )
        );
        throw new Error("Failed to update refill cart quantity");
      }
    } catch (error) {
      console.error("Error updating refill cart quantity:", error);
      setError("Failed to update quantity: " + error.message);
    }
  };

  const handleDecrease = async (id, volume) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const item = productCartItem.find(
        (p) => p.article._id === id && p.volume === volume
      );
      if (!item || item.quantity <= 1) return;

      const newQuantity = item.quantity - 1;
      const multiplier = getPriceMultiplier(volume);
      const adjustedPrice = item.article.prix * multiplier;

      setProductCartItem((prev) =>
        prev.map((p) =>
          p.article._id === id && p.volume === volume
            ? { ...p, quantity: newQuantity }
            : p
        )
      );
      setError(null);

      const response = await axios.put(
        `${BACKEND_URL}/refill-cart/update`,
        {
          articleId: id,
          quantity: newQuantity,
          volume,
          price: adjustedPrice,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (!response.status === 200) {
        setProductCartItem((prev) =>
          prev.map((p) =>
            p.article._id === id && p.volume === volume
              ? { ...p, quantity: item.quantity }
              : p
          )
        );
        throw new Error("Failed to update refill cart quantity");
      }
    } catch (error) {
      console.error("Error updating refill cart quantity:", error);
      setError("Failed to update quantity: " + error.message);
    }
  };

  const handleCheckout = () => {
    setShowDeliveryPopup(true);
  };

  const handleConfirmCheckout = async () => {
    try {
      const authToken = localStorage.getItem("authToken");
      const items = productCartItem.map((product) => ({
        articleId: product.article._id,
        quantity: product.quantity,
        volume: product.volume,
        price: product.article.prix * getPriceMultiplier(product.volume),
      }));

      if (usePoints && userPoints < totalPoints) {
        setError("Insufficient points to complete this order.");
        return;
      }

      const response = await axios.post(
        `${BACKEND_URL}/orders/create`,
        {
          items,
          deliveryOption,
          deliveryDate:
            deliveryOption === "custom"
              ? new Date(deliveryDate)
              : nextCollectionDate,
          usePoints,
          type: "refill",
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (response.status === 201) {
        setProductCartItem([]);
        setShowDeliveryPopup(false);
        setError(null);
        toast.success("Commande passée avec succès !");
      }
    } catch (error) {
      console.error("Error creating refill order:", error);
      setError(error.response?.data?.message || "Failed to place order.");
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const basePrice = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    const multiplier = getPriceMultiplier(product.volume);
    return acc + basePrice * quantity * multiplier;
  }, 0);

  const totalPoints = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading refill cart...</p>;
  if (error && productCartItem.length === 0)
    return <p className="error-message-refill">{error}</p>;

  return (
    <div className="cart-container-refill">
      <h2 className="cart-title-refill">Vos articles de recharge </h2>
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
                      Remove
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
              </div>
            );
          })
        )}

        <div className="cart-final-total-refill">
          <span>Final Total:</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
        <div className="cart-final-total-refill">
          <span>Total Points Required:</span>
          <span>{formatNumber(totalPoints)}</span>
        </div>
        <div className="cart-final-total-refill">
          <span>Your Points:</span>
          <span>{formatNumber(userPoints)}</span>
        </div>
        <div className="cart-summary-refill">
          <button
            className="checkout-button-refill"
            onClick={handleCheckout}
            disabled={productCartItem.length === 0}
          >
            Finaliser la commande
          </button>
        </div>
      </div>

      {showDeliveryPopup && (
        <div className="modal-refill">
          <div className="modal-content-refill">
            <h2>Choisissez l'option de livraison</h2>
            {error && <p className="error-message-refill">{error}</p>}
            <div className="article-form-refill">
              <label>
                <input
                  id="input-refill-cart"
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => setUsePoints(e.target.checked)}
                  disabled={userPoints < totalPoints}
                />
                Use Points ({formatNumber(totalPoints)} requis,{" "}
                {formatNumber(userPoints)} Disponible)
              </label>
              <label>
                <input
                  id="input-refill-cart"
                  type="radio"
                  value="custom"
                  checked={deliveryOption === "custom"}
                  onChange={() => setDeliveryOption("custom")}
                />
                Choix personnalisé de la date de livraison (+7 TND)
              </label>
              {deliveryOption === "custom" && (
                <input
                  id="input-refill-cart"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              )}
              <label>
                <input
                  id="input-refill-cart"
                  type="radio"
                  value="collection"
                  checked={deliveryOption === "collection"}
                  onChange={() => setDeliveryOption("collection")}
                  disabled={!nextCollectionDate}
                />
                Prochain jour de collecte (
                {nextCollectionDate
                  ? new Date(nextCollectionDate).toLocaleDateString("fr-TN")
                  : "No upcoming collection"}
                )
              </label>
              <div className="action-buttons-refill">
                <button
                  className="submit-btn-refill"
                  onClick={handleConfirmCheckout}
                  disabled={
                    (deliveryOption === "custom" && !deliveryDate) ||
                    (deliveryOption === "collection" && !nextCollectionDate) ||
                    (usePoints && userPoints < totalPoints)
                  }
                >
                  Confirmer
                </button>
                <button
                  className="close-btn-refill"
                  onClick={() => {
                    setShowDeliveryPopup(false);
                    setError(null);
                  }}
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ToastContainer />
    </div>
  );
};

export default RefillCart;
