import React, { useState } from "react";
import "./Card.css";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const BACKEND_URL = "http://localhost:5001";

const Card = ({
  _id,
  name,
  description,
  price,
  points,
  CO2,
  image,
  stock,
  isRefill = false,
  onAddToCart,
  category,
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
      console.error("No auth token found");
      toast.error(
        "Vous devez être connecté pour ajouter des articles au panier.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
      return;
    }

    if ((stock || 0) < 1) {
      console.error("Item out of stock:", name);
      toast.error(
        "Impossible d'ajouter au panier : article en rupture de stock.",
        {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        }
      );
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

      console.log(`Adding to ${isRefill ? "refill " : ""}cart:`, {
        endpoint,
        body,
        authToken,
      });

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
            `Échec de l'ajout au ${isRefill ? "refill " : ""}panier`
        );
      }

      const data = await response.json();
      console.log(`Item added to ${isRefill ? "refill " : ""}cart:`, data);
      return data;
    } catch (error) {
      console.error(`Error adding to ${isRefill ? "refill " : ""}cart:`, error);
      throw error;
    }
  };

  const handleConfirmAdd = () => {
    console.log("handleConfirmAdd called for:", name, isRefill, volume);
    if (onAddToCart) {
      onAddToCart(handleAddToCart, name, isRefill, volume);
    }
  };

  return (
    <div className="card-container">
      <Link
        to={isRefill ? `/refill-product/${_id}` : `/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        {category && category !== "undefined" && (
          <span
            className="category-badge"
            style={{
              backgroundColor: isRefill ? "#4488c7" : "#39a848",
            }}
          >
            {category}
          </span>
        )}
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
      <p className="product-co2" style={{ color: "#374151", fontSize: "1rem" }}>
        CO2 Économisé: {CO2 || 0} kg
      </p>
      <p
        className="product-stock"
        style={{
          color: (stock || 0) > 0 ? "#374151" : "#ff0000",
          fontSize: "1rem",
        }}
      >
        Stock: {(stock || 0) > 0 ? stock : "En rupture de stock"}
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
        onClick={handleConfirmAdd}
        disabled={(stock || 0) === 0}
      >
        Ajouter au panier
      </button>
    </div>
  );
};

export default Card;
