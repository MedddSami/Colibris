/*import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Cart.css";
import moment from "moment";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [usePoints, setUsePoints] = useState(false);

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
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const validItems = response.data.items.filter(
          (item) => item.article && item.article.prix !== undefined
        );
        setProductCartItem(validItems);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.response?.data?.message || "Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };

    const fetchAvailableCollections = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(
          "http://localhost:5001/available-collections",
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

    fetchCart();
    fetchAvailableCollections();
  }, []);

  const handleRemove = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article?._id !== id)
      );
      setError(null);
    } catch (error) {
      console.error("Error removing item:", error);
      setError(
        error.response?.data?.message || "Error removing item from cart."
      );
    }
  };

  const handleIncrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id
          ? { ...product, quantity: product.quantity + 1 }
          : product
      );
      const item = updatedItems.find((p) => p.article._id === id);
      if (item.article.quantite < item.quantity) {
        setError(`Insufficient stock for ${item.article.nom}.`);
        return;
      }
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: item.quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
    }
  };

  const handleDecrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id && product.quantity > 1
          ? { ...product, quantity: product.quantity - 1 }
          : product
      );
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: updatedItems.find((p) => p.article._id === id).quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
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
      }));

      const response = await axios.post(
        "http://localhost:5001/orders/create",
        {
          items,
          deliveryOption,
          deliveryDate:
            deliveryOption === "custom"
              ? new Date(deliveryDate)
              : nextCollectionDate,
          usePoints,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (response.status === 201) {
        setProductCartItem([]);
        setShowDeliveryPopup(false);
        setError(null);
        alert("Order placed successfully!");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      setError(error.response?.data?.message || "Failed to place order.");
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPointsRequired = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Cart Items</h2>
      <div className="cart-table">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => {
            if (!product.article) return null;
            const imageUrl = product.article?.photo?.startsWith("/uploads")
              ? `http://localhost:5001${product.article.photo}`
              : product.article?.photo || "/placeholder.svg";

            const total =
              (product.article?.prix ?? 0) * (product.quantity ?? 0);

            return (
              <div className="cart-product-row" key={product.article._id}>
                <div className="cart-product">
                  <img src={imageUrl} alt={product.article.nom || "Product"} />
                  <div>
                    <p className="cart-product-name">
                      {product.article.nom || "Unknown Product"}
                    </p>
                    <button
                      className="cart-product-remove"
                      onClick={() => handleRemove(product.article._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="cart-product-price">
                  {formatCurrency(product.article?.prix || 0)}
                </p>
                <div className="cart-product-quantity">
                  <div className="quantity-control">
                    <button onClick={() => handleDecrease(product.article._id)}>
                      -
                    </button>
                    <span>{product.quantity || 0}</span>
                    <button onClick={() => handleIncrease(product.article._id)}>
                      +
                    </button>
                  </div>
                </div>
                <p className="cart-product-total">{formatCurrency(total)}</p>
                <p className="cart-product-points">
                  {formatNumber(product.article?.points || 0)} points
                </p>
              </div>
            );
          })
        )}

        <div className="cart-final-total">
          <span>Final Total:</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
        <div className="cart-final-total">
          <span>Total Points Required:</span>
          <span>{formatNumber(totalPointsRequired)}</span>
        </div>
        <div className="cart-summary">
          <button
            className="checkout-button"
            onClick={handleCheckout}
            disabled={productCartItem.length === 0}
          >
            Check-out
          </button>
        </div>
      </div>

      {showDeliveryPopup && (
        <div className="modal">
          <div className="modal-content">
            <h2>Choose Delivery Option</h2>
            {error && <p className="error-message">{error}</p>}
            <div className="article-form">
              <label>
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => setUsePoints(e.target.checked)}
                />
                Use Points ({formatNumber(totalPointsRequired)} required)
              </label>
              <label>
                <input
                  type="radio"
                  value="custom"
                  checked={deliveryOption === "custom"}
                  onChange={() => setDeliveryOption("custom")}
                />
                Custom Delivery Date (+7 TND)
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
                Next Collection Day (
                {nextCollectionDate
                  ? new Date(nextCollectionDate).toLocaleDateString("fr-TN")
                  : "No upcoming collection"}
                )
              </label>
              <div className="action-buttons">
                <button
                  className="submit-btn"
                  onClick={handleConfirmCheckout}
                  disabled={
                    (deliveryOption === "custom" && !deliveryDate) ||
                    (deliveryOption === "collection" && !nextCollectionDate)
                  }
                >
                  Confirm
                </button>
                <button
                  className="close-btn"
                  onClick={() => {
                    setShowDeliveryPopup(false);
                    setError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;*/
/*import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Cart.css";
import moment from "moment";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [usePoints, setUsePoints] = useState(false);
  const [userPoints, setUserPoints] = useState(0);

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
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const validItems = response.data.items.filter(
          (item) => item.article && item.article.prix !== undefined
        );
        setProductCartItem(validItems);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.response?.data?.message || "Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };

    const fetchAvailableCollections = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(
          "http://localhost:5001/available-collections",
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
        const response = await axios.get(
          "http://localhost:5001/orders/points",
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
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
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article?._id !== id)
      );
      setError(null);
    } catch (error) {
      console.error("Error removing item:", error);
      setError(
        error.response?.data?.message || "Error removing item from cart."
      );
    }
  };

  const handleIncrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id
          ? { ...product, quantity: product.quantity + 1 }
          : product
      );
      const item = updatedItems.find((p) => p.article._id === id);
      if (item.article.quantite < item.quantity) {
        setError(`Insufficient stock for ${item.article.nom}.`);
        return;
      }
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: item.quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
    }
  };

  const handleDecrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id && product.quantity > 1
          ? { ...product, quantity: product.quantity - 1 }
          : product
      );
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: updatedItems.find((p) => p.article._id === id).quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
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
      }));

      if (usePoints && userPoints < totalPointsRequired) {
        setError("Insufficient points to complete this order.");
        return;
      }

      const response = await axios.post(
        "http://localhost:5001/orders/create",
        {
          items,
          deliveryOption,
          deliveryDate:
            deliveryOption === "custom"
              ? new Date(deliveryDate)
              : nextCollectionDate,
          usePoints,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (response.status === 201) {
        setProductCartItem([]);
        setShowDeliveryPopup(false);
        setError(null);
        alert("Order placed successfully!");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      setError(error.response?.data?.message || "Failed to place order.");
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPointsRequired = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Cart Items</h2>
      <div className="cart-table">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => {
            if (!product.article) return null;
            const imageUrl = product.article?.photo?.startsWith("/uploads")
              ? `http://localhost:5001${product.article.photo}`
              : product.article?.photo || "/placeholder.svg";

            const total =
              (product.article?.prix ?? 0) * (product.quantity ?? 0);

            return (
              <div className="cart-product-row" key={product.article._id}>
                <div className="cart-product">
                  <img src={imageUrl} alt={product.article.nom || "Product"} />
                  <div>
                    <p className="cart-product-name">
                      {product.article.nom || "Unknown Product"}
                    </p>
                    <button
                      className="cart-product-remove"
                      onClick={() => handleRemove(product.article._id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="cart-product-price">
                  {formatCurrency(product.article?.prix || 0)}
                </p>
                <div className="cart-product-quantity">
                  <div className="quantity-control">
                    <button onClick={() => handleDecrease(product.article._id)}>
                      -
                    </button>
                    <span>{product.quantity || 0}</span>
                    <button onClick={() => handleIncrease(product.article._id)}>
                      +
                    </button>
                  </div>
                </div>
                <p className="cart-product-total">{formatCurrency(total)}</p>
                <p className="cart-product-points">
                  {formatNumber(product.article?.points || 0)} points
                </p>
              </div>
            );
          })
        )}

        <div className="cart-final-total">
          <span>Final Total:</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
        <div className="cart-final-total">
          <span>Total Points Required:</span>
          <span>{formatNumber(totalPointsRequired)}</span>
        </div>
        <div className="cart-final-total">
          <span>Your Points:</span>
          <span>{formatNumber(userPoints)}</span>
        </div>
        <div className="cart-summary">
          <button
            className="checkout-button"
            onClick={handleCheckout}
            disabled={productCartItem.length === 0}
          >
            Check-out
          </button>
        </div>
      </div>

      {showDeliveryPopup && (
        <div className="modal">
          <div className="modal-content">
            <h2>Choose Delivery Option</h2>
            {error && <p className="error-message">{error}</p>}
            <div className="article-form">
              <label>
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => setUsePoints(e.target.checked)}
                  disabled={userPoints < totalPointsRequired}
                />
                Use Points ({formatNumber(totalPointsRequired)} required,{" "}
                {formatNumber(userPoints)} available)
              </label>
              <label>
                <input
                  type="radio"
                  value="custom"
                  checked={deliveryOption === "custom"}
                  onChange={() => setDeliveryOption("custom")}
                />
                Custom Delivery Date (+7 TND)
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
                Next Collection Day (
                {nextCollectionDate
                  ? new Date(nextCollectionDate).toLocaleDateString("fr-TN")
                  : "No upcoming collection"}
                )
              </label>
              <div className="action-buttons">
                <button
                  className="submit-btn"
                  onClick={handleConfirmCheckout}
                  disabled={
                    (deliveryOption === "custom" && !deliveryDate) ||
                    (deliveryOption === "collection" && !nextCollectionDate) ||
                    (usePoints && userPoints < totalPointsRequired)
                  }
                >
                  Confirm
                </button>
                <button
                  className="close-btn"
                  onClick={() => {
                    setShowDeliveryPopup(false);
                    setError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
*/
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Cart.css";
import moment from "moment";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState("custom");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [nextCollectionDate, setNextCollectionDate] = useState(null);
  const [usePoints, setUsePoints] = useState(false);
  const [userPoints, setUserPoints] = useState(0);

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
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const validItems = response.data.items.filter(
          (item) => item.article && item.article.prix !== undefined
        );
        setProductCartItem(validItems);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError(err.response?.data?.message || "Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };

    const fetchAvailableCollections = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get(
          "http://localhost:5001/available-collections",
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
        const response = await axios.get(
          "http://localhost:5001/orders/points",
          {
            headers: { Authorization: `Bearer ${authToken}` },
          }
        );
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
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article?._id !== id)
      );
      setError(null);
    } catch (error) {
      console.error("Error removing item:", error);
      setError(
        error.response?.data?.message || "Error removing item from cart."
      );
    }
  };

  const handleIncrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id
          ? { ...product, quantity: product.quantity + 1 }
          : product
      );
      const item = updatedItems.find((p) => p.article._id === id);
      if (item.article.quantite < item.quantity) {
        setError(`Insufficient stock for ${item.article.nom}.`);
        return;
      }
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: item.quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
    }
  };

  const handleDecrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id && product.quantity > 1
          ? { ...product, quantity: product.quantity - 1 }
          : product
      );
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: updatedItems.find((p) => p.article._id === id).quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      setError(null);
    } catch (error) {
      console.error("Error updating quantity:", error);
      setError(error.response?.data?.message || "Error updating quantity.");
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
      }));

      if (usePoints && userPoints < totalPointsRequired) {
        setError("Insufficient points to complete this order.");
        return;
      }

      const response = await axios.post(
        "http://localhost:5001/orders/create",
        {
          items,
          deliveryOption,
          deliveryDate:
            deliveryOption === "custom"
              ? new Date(deliveryDate)
              : nextCollectionDate,
          usePoints,
          type: "shop",
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );

      if (response.status === 201) {
        setProductCartItem([]);
        setShowDeliveryPopup(false);
        setError(null);
        alert("Order placed successfully!");
      }
    } catch (error) {
      console.error("Error creating order:", error);
      setError(error.response?.data?.message || "Failed to place order.");
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPointsRequired = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading cart...</p>;
  if (error && productCartItem.length === 0)
    return <p className="error-message-refill">{error}</p>;

  return (
    <div className="cart-container-refill">
      <h2 className="cart-title-refill">Your Cart Items</h2>
      {error && <p className="error-message-refill">{error}</p>}
      <div className="cart-table-refill">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => {
            if (!product.article) return null;
            const imageUrl = product.article?.photo?.startsWith("/uploads")
              ? `http://localhost:5001${product.article.photo}`
              : product.article?.photo || "/placeholder.svg";

            const total =
              (product.article?.prix ?? 0) * (product.quantity ?? 0);

            return (
              <div
                className="cart-product-row-refill"
                key={product.article._id}
              >
                <div className="cart-product-refill">
                  <img
                    src={imageUrl}
                    alt={product.article.nom || "Product"}
                    className="cart-product-image-refill"
                  />
                  <div>
                    <p className="cart-product-name-refill">
                      {product.article.nom || "Unknown Product"}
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
                  {formatCurrency(product.article?.prix || 0)}
                </p>
                <div className="cart-product-quantity-refill">
                  <div className="quantity-control-refill">
                    <button
                      onClick={() => handleDecrease(product.article._id)}
                      disabled={product.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{product.quantity || 0}</span>
                    <button
                      onClick={() => handleIncrease(product.article._id)}
                      disabled={product.article.quantite < product.quantity + 1}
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
          <span>{formatNumber(totalPointsRequired)}</span>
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
            Check-out
          </button>
        </div>
      </div>

      {showDeliveryPopup && (
        <div className="modal-refill">
          <div className="modal-content-refill">
            <h2>Choose Delivery Option</h2>
            {error && <p className="error-message-refill">{error}</p>}
            <div className="article-form-refill">
              <label>
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => setUsePoints(e.target.checked)}
                  disabled={userPoints < totalPointsRequired}
                />
                Use Points ({formatNumber(totalPointsRequired)} required,{" "}
                {formatNumber(userPoints)} available)
              </label>
              <label>
                <input
                  type="radio"
                  value="custom"
                  checked={deliveryOption === "custom"}
                  onChange={() => setDeliveryOption("custom")}
                />
                Custom Delivery Date (+7 TND)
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
                Next Collection Day (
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
                    (usePoints && userPoints < totalPointsRequired)
                  }
                >
                  Confirm
                </button>
                <button
                  className="close-btn-refill"
                  onClick={() => {
                    setShowDeliveryPopup(false);
                    setError(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
