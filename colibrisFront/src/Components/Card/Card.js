/*import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  price,
  points,
  image,
  stock,
  isRefill = false,
}) => {
  const [volume, setVolume] = useState("1L");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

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

  const adjustedPrice = (price || 0) * getPriceMultiplier(volume);

  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    if ((stock || 0) < 1) {
      alert("Cannot add to cart: item is out of stock.");
      return;
    }

    try {
      const endpoint = isRefill ? "/refill-cart/add" : "/cart/add";
      const body = isRefill
        ? JSON.stringify({
            articleId: _id,
            quantity: 1,
            volume,
            price: adjustedPrice,
          })
        : JSON.stringify({ articleId: _id, quantity: 1 });

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            `Failed to add item to ${isRefill ? "refill " : ""}cart`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      alert(`Item added to ${isRefill ? "refill " : ""}cart successfully!`);
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      alert(
        `Failed to add item to ${isRefill ? "refill " : ""}cart: ${
          error.message
        }`
      );
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: isRefill ? "#1e90ff" : "#39a848" }}>
        <span>{formatCurrency(adjustedPrice)}</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points || 0}
      </p>
      <p
        className="product-stock"
        style={{
          color: (stock || 0) > 0 ? "#374151" : "#ff0000",
          fontSize: "1rem",
        }}
      >
        Stock: {(stock || 0) > 0 ? stock : "Out of stock"}
      </p>
      {isRefill && (
        <div className="volume-section">
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-select"
          >
            <option value="1L">1L</option>
            <option value="2L">2L</option>
            <option value="5L">5L</option>
          </select>
        </div>
      )}
      <button
        className="add-cart-button"
        style={{
          backgroundColor: isRefill ? "#1e90ff" : "#39a848",
          opacity: (stock || 0) === 0 ? 0.5 : 1,
          cursor: (stock || 0) === 0 ? "not-allowed" : "pointer",
        }}
        onClick={handleAddToCart}
        disabled={(stock || 0) === 0}
      >
        Add to cart
      </button>
    </div>
  );
};

export default Card;*/
/*import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  price,
  points,
  image,
  isRefill = false,
}) => {
  const [volume, setVolume] = useState("1L");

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

  const adjustedPrice = price * getPriceMultiplier(volume);

  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    try {
      const endpoint = isRefill ? "/refill-cart/add" : "/cart/add";
      const body = isRefill
        ? JSON.stringify({
            articleId: _id,
            quantity: 1,
            volume,
            price: adjustedPrice,
          })
        : JSON.stringify({ articleId: _id, quantity: 1 });

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            `Failed to add item to ${isRefill ? "refill " : ""}cart`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      alert(`Item added to ${isRefill ? "refill " : ""}cart successfully!`);
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      alert(
        `Failed to add item to ${isRefill ? "refill " : ""}cart: ${
          error.message
        }`
      );
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: isRefill ? "#1e90ff" : "#39a848" }}>
        <span>{adjustedPrice.toFixed(2)}dt</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points}
      </p>
      {isRefill && (
        <div className="volume-section">
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-select"
          >
            <option value="1L">1L</option>
            <option value="2L">2L</option>
            <option value="5L">5L</option>
          </select>
        </div>
      )}
      <button
        className="add-cart-button"
        style={{ backgroundColor: isRefill ? "#1e90ff" : "#39a848" }}
        onClick={handleAddToCart}
      >
        Add to cart
      </button>
    </div>
  );
};

export default Card;
import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  prix,
  points,
  image,
  quantite,
  isRefill = false,
}) => {
  const [volume, setVolume] = useState("1L");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(value);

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

  const adjustedPrice = prix * getPriceMultiplier(volume);

  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    if (quantite < 1) {
      alert("Cannot add to cart: item is out of stock.");
      return;
    }

    try {
      const endpoint = isRefill ? "/refill-cart/add" : "/cart/add";
      const body = isRefill
        ? JSON.stringify({
            articleId: _id,
            quantity: 1,
            volume,
            price: adjustedPrice,
          })
        : JSON.stringify({ articleId: _id, quantity: 1 });

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            `Failed to add item to ${isRefill ? "refill " : ""}cart`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      alert(`Item added to ${isRefill ? "refill " : ""}cart successfully!`);
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      alert(
        `Failed to add item to ${isRefill ? "refill " : ""}cart: ${
          error.message
        }`
      );
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: isRefill ? "#1e90ff" : "#39a848" }}>
        <span>{formatCurrency(adjustedPrice)}</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points}
      </p>
      <p
        className="product-quantite"
        style={{
          color: quantite > 0 ? "#374151" : "#ff0000",
          fontSize: "1rem",
        }}
      >
        Stock: {quantite > 0 ? quantite : "Out of stock"}
      </p>
      {isRefill && (
        <div className="volume-section">
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-select"
          >
            <option value="1L">1L</option>
            <option value="2L">2L</option>
            <option value="5L">5L</option>
          </select>
        </div>
      )}
      <button
        className="add-cart-button"
        style={{
          backgroundColor: isRefill ? "#1e90ff" : "#39a848",
          opacity: quantite === 0 ? 0.5 : 1,
          cursor: quantite === 0 ? "not-allowed" : "pointer",
        }}
        onClick={handleAddToCart}
        disabled={quantite === 0}
      >
        Add to cart
      </button>
    </div>
  );
};

export default Card;*/
/*import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  prix,
  points,
  image,
  quantite,
  isRefill = false,
}) => {
  const [volume, setVolume] = useState("1L");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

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

  const adjustedPrice = (prix || 0) * getPriceMultiplier(volume);

  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    if ((quantite || 0) < 1) {
      alert("Cannot add to cart: item is out of stock.");
      return;
    }

    try {
      const endpoint = isRefill ? "/refill-cart/add" : "/cart/add";
      const body = isRefill
        ? JSON.stringify({
            articleId: _id,
            quantity: 1,
            volume,
            price: adjustedPrice,
          })
        : JSON.stringify({ articleId: _id, quantity: 1 });

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            `Failed to add item to ${isRefill ? "refill " : ""}cart`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      alert(`Item added to ${isRefill ? "refill " : ""}cart successfully!`);
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      alert(
        `Failed to add item to ${isRefill ? "refill " : ""}cart: ${
          error.message
        }`
      );
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: isRefill ? "#1e90ff" : "#39a848" }}>
        <span>{formatCurrency(adjustedPrice)}</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points || 0}
      </p>
      <p
        className="product-quantite"
        style={{
          color: (quantite || 0) > 0 ? "#374151" : "#ff0000",
          fontSize: "1rem",
        }}
      >
        Stock: {(quantite || 0) > 0 ? quantite : "Out of stock"}
      </p>
      {isRefill && (
        <div className="volume-section">
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-select"
          >
            <option value="1L">1L</option>
            <option value="2L">2L</option>
            <option value="5L">5L</option>
          </select>
        </div>
      )}
      <button
        className="add-cart-button"
        style={{
          backgroundColor: isRefill ? "#1e90ff" : "#39a848",
          opacity: (quantite || 0) === 0 ? 0.5 : 1,
          cursor: (quantite || 0) === 0 ? "not-allowed" : "pointer",
        }}
        onClick={handleAddToCart}
        disabled={(quantite || 0) === 0}
      >
        Add to cart
      </button>
    </div>
  );
};

export default Card;*/
import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  price,
  points,
  image,
  stock,
  isRefill = false,
}) => {
  const [volume, setVolume] = useState("1L");

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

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

  const adjustedPrice = (price || 0) * getPriceMultiplier(volume);

  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    if ((stock || 0) < 1) {
      alert("Cannot add to cart: item is out of stock.");
      return;
    }

    try {
      const endpoint = isRefill ? "/refill-cart/add" : "/cart/add";
      const body = isRefill
        ? JSON.stringify({
            articleId: _id,
            quantity: 1,
            volume,
            price: adjustedPrice,
          })
        : JSON.stringify({ articleId: _id, quantity: 1 });

      const response = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            `Failed to add item to ${isRefill ? "refill " : ""}cart`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      alert(`Item added to ${isRefill ? "refill " : ""}cart successfully!`);
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      alert(
        `Failed to add item to ${isRefill ? "refill " : ""}cart: ${
          error.message
        }`
      );
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 style={{ marginBottom: "0.7rem" }} className="name">
        {name}
      </h2>
      <p>
        {description.length > 100
          ? `${description.substring(0, 100)}...`
          : description}
      </p>
      <p
        style={{ color: isRefill ? "#1e90ff" : "#39a848", marginTop: "0.7rem" }}
      >
        <span>{formatCurrency(adjustedPrice)}</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points || 0}
      </p>
      <p
        className="product-stock"
        style={{
          color: (stock || 0) > 0 ? "#374151" : "#ff0000",
          fontSize: "1rem",
        }}
      >
        Stock: {(stock || 0) > 0 ? stock : "Out of stock"}
      </p>
      {isRefill && (
        <div className="volume-section">
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className="volume-select"
          >
            <option value="1L">1L</option>
            <option value="2L">2L</option>
            <option value="5L">5L</option>
          </select>
        </div>
      )}
      <button
        className="add-cart-button"
        style={{
          backgroundColor: isRefill ? "#4488c7" : "#39a848",
          opacity: (stock || 0) === 0 ? 0.5 : 1,
          cursor: (stock || 0) === 0 ? "not-allowed" : "pointer",
        }}
        onClick={handleAddToCart}
        disabled={(stock || 0) === 0}
      >
        Add to cart
      </button>
    </div>
  );
};

export default Card;
