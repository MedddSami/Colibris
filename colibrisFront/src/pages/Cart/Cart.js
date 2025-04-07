/*import React, { useState, useEffect } from "react";
import axios from "axios";
import CartProduct from "../../Components/CartProduct";
import "./Cart.css";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper function to format currency
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  // Helper function to format numbers
  const formatNumber = (value) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setProductCartItem(response.data.items);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError("Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, []);
  useEffect(() => {
    console.log("Updated Cart Items:", productCartItem);
  }, [productCartItem]);

  const handleRemove = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article._id !== id)
      );
    } catch (error) {
      console.error("Error removing item:", error);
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
      setProductCartItem(updatedItems);
      await axios.put(
        "http://localhost:5001/cart/update",
        {
          articleId: id,
          quantity: updatedItems.find((p) => p.article._id === id).quantity,
        },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
    } catch (error) {
      console.error("Error updating quantity:", error);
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
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p>{error}</p>;

  // Calculate final total and total points
  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPoints = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Cart Items</h2>
      <div className="cart-table">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => (
            <CartProduct
              product={product}
              onRemove={() => handleRemove(product.article._id)}
              onIncrease={() => handleIncrease(product.article._id)}
              onDecrease={() => handleDecrease(product.article._id)}
            />
          ))
        )}
        <div className="cart-final-total">
          <span>Final Total:</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
        <div className="cart-final-total">
          <span>Total Points:</span>
          <span>{formatNumber(totalPoints)}</span>
        </div>
        <div className="cart-summary">
          <button className="checkout-button">Check-out</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;*/

/*import React, { useState, useEffect } from "react";
import axios from "axios";
import CartProduct from "../../Components/CartProduct";
import "./Cart.css";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Currency formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  // Number formatter
  const formatNumber = (value) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

  // Fetch cart data
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setProductCartItem(response.data.items);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError("Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // For debugging
  useEffect(() => {
    console.log("Updated Cart Items:", productCartItem);
  }, [productCartItem]);

  // Remove product from cart
  const handleRemove = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article._id !== id)
      );
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // Increase quantity
  const handleIncrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id
          ? { ...product, quantity: product.quantity + 1 }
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
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  // Decrease quantity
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
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  // Totals
  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPoints = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Cart Items</h2>
      <div className="cart-table">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => (
            <CartProduct
              key={product.article._id}
              product={product}
              onRemove={() => handleRemove(product.article._id)}
              onIncrease={() => handleIncrease(product.article._id)}
              onDecrease={() => handleDecrease(product.article._id)}
            />
          ))
        )}

        <div className="cart-final-total">
          <span>Final Total:</span>
          <span>{formatCurrency(finalTotal)}</span>
        </div>
        <div className="cart-final-total">
          <span>Total Points:</span>
          <span>{formatNumber(totalPoints)}</span>
        </div>
        <div className="cart-summary">
          <button className="checkout-button">Check-out</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;*/

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Cart.css";

const Cart = () => {
  const [productCartItem, setProductCartItem] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Currency formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);

  // Number formatter
  const formatNumber = (value) =>
    new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

  // Fetch cart data
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const response = await axios.get("http://localhost:5001/cart", {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        setProductCartItem(response.data.items);
      } catch (err) {
        console.error("Error fetching cart:", err);
        setError("Failed to load cart.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  // Remove product from cart
  const handleRemove = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      await axios.delete(`http://localhost:5001/cart/remove/${id}`, {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setProductCartItem(
        productCartItem.filter((product) => product.article._id !== id)
      );
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  // Increase quantity
  const handleIncrease = async (id) => {
    try {
      const authToken = localStorage.getItem("authToken");
      const updatedItems = productCartItem.map((product) =>
        product.article._id === id
          ? { ...product, quantity: product.quantity + 1 }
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
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  // Decrease quantity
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
    } catch (error) {
      console.error("Error updating quantity:", error);
    }
  };

  const finalTotal = productCartItem.reduce((acc, product) => {
    const price = product.article?.prix ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + price * quantity;
  }, 0);

  const totalPoints = productCartItem.reduce((acc, product) => {
    const points = product.article?.points ?? 0;
    const quantity = product.quantity ?? 0;
    return acc + points * quantity;
  }, 0);

  if (loading) return <p>Loading cart...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Cart Items</h2>
      <div className="cart-table">
        {productCartItem.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          productCartItem.map((product) => {
            const imageUrl = product.article?.photo?.startsWith("/uploads")
              ? `http://localhost:5001${product.article.photo}`
              : product.article?.photo || "/placeholder.svg";

            const total =
              (product.article?.prix ?? 0) * (product.quantity ?? 0);

            return (
              <div className="cart-product-row" key={product.article._id}>
                <div className="cart-product">
                  <img src={imageUrl} alt={product.article?.nom || "Product"} />
                  <div>
                    <p className="cart-product-name">
                      {product.article?.nom || "Unknown Product"}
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
                  ${product.article?.prix?.toFixed(2) || "0.00"}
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
                <p className="cart-product-total">${total.toFixed(2)}</p>
                <p className="cart-product-points">
                  {product.article?.points || 0} points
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
          <span>Total Points:</span>
          <span>{formatNumber(totalPoints)}</span>
        </div>
        <div className="cart-summary">
          <button className="checkout-button">Check-out</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
