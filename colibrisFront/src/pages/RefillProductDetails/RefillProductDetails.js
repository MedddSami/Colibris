import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { FaCartPlus } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./RefillProductDetails.css";

const BACKEND_URL = "http://localhost:5001";

// Confirmation Popup Component
const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="confirmation-popup">
      <div className="confirmation-popup-content">
        <p className="confirmation-popup-message">{message}</p>
        <div className="confirmation-popup-actions">
          <button className="confirmation-popup-confirm" onClick={onConfirm}>
            Confirmer
          </button>
          <button className="confirmation-popup-cancel" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

const RefillProductDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [volume, setVolume] = useState("1L");
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    message: "",
    onConfirm: () => {},
  });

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

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/refill-articles/${id}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Refill article not found");
        }
        const data = await response.json();
        setArticle({
          ...data,
          CO2_refill: data.CO2_refill || 0,
          category: data.category?.name || "Liquides", // Extract category name
        });
      } catch (error) {
        console.error("Erreur lors du chargement de l'article:", error);
        toast.error("Failed to load article: " + error.message);
      }
    };
    fetchArticle();
  }, [id]);

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => quantity > 1 && setQuantity((prev) => prev - 1);

  const handleAddCartProduct = () => {
    setConfirmConfig({
      message: `Voulez-vous ajouter ${article.nom} (${volume}) x${quantity} à votre panier de recharge ?`,
      onConfirm: () => {
        addToCartConfirmed();
        setShowConfirm(false);
      },
    });
    setShowConfirm(true);
  };

  const addToCartConfirmed = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      toast.error(
        "Vous devez être connecté pour ajouter des articles au panier."
      );
      return;
    }
    try {
      const multiplier = getPriceMultiplier(volume);
      const adjustedPrice = article.prix * multiplier;
      const adjustedCO2 = (article.CO2_refill || 0) * multiplier;
      const response = await fetch(`${BACKEND_URL}/refill-cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          articleId: article._id,
          quantity,
          volume,
          price: adjustedPrice,
          CO2_refill: adjustedCO2,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to add item to refill cart"
        );
      }

      const data = await response.json();
      console.log("Item added to refill cart:", data);
      toast.success("Article ajouté au panier de recharge avec succès !");
    } catch (error) {
      console.error("Error adding to refill cart:", error);
      toast.error("Échec de l'ajout au panier de recharge : " + error.message);
    }
  };

  if (!article) return <p>Chargement...</p>;

  const multiplier = getPriceMultiplier(volume);
  const adjustedPrice = article.prix * multiplier;
  const adjustedCO2 = (article.CO2_refill || 0) * multiplier * quantity;

  return (
    <div className="pd-container">
      <div className="pd-content">
        <div className="pd-left-section">
          <h1 className="pd-product-title">{article.nom}</h1>
          <p className="pd-category">Catégorie: {article.category}</p>
          <div className="pd-image-container">
            <img
              src={
                article.photo
                  ? `${BACKEND_URL}${article.photo}`
                  : "/default-image.jpg"
              }
              alt={article.nom}
              className="pd-product-image"
            />
          </div>
        </div>

        <div className="pd-right-section">
          <div className="pd-price-section">
            <h2 className="pd-price">
              {adjustedPrice.toFixed(2)} <span className="pd-currency">dt</span>
            </h2>
          </div>

          <div className="pd-points-section">
            <p className="pd-points">Points: {article.points * quantity}</p>
          </div>

          <div className="pd-co2-section">
            <p className="pd-co2">CO2 Économisé: {adjustedCO2.toFixed(2)} kg</p>
          </div>

          <div className="pd-quantity-section">
            <p className="pd-quantity-label">Quantité</p>
            <div className="pd-quantity-controls">
              <button
                className="pd-quantity-btn pd-decrement"
                onClick={handleDecrement}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="pd-quantity-value">{quantity}</span>
              <button
                className="pd-quantity-btn pd-increment"
                onClick={handleIncrement}
              >
                +
              </button>
            </div>
          </div>

          <div className="pd-volume-section">
            <p className="pd-volume-label">Volume</p>
            <select
              value={volume}
              onChange={(e) => setVolume(e.target.value)}
              className="pd-volume-select"
            >
              <option value="1L">1L</option>
              <option value="2L">2L</option>
              <option value="5L">5L</option>
            </select>
          </div>

          <div className="pd-description-section">
            <p className="pd-description">{article.description}</p>
          </div>

          <div className="pd-cart-section">
            <button
              onClick={handleAddCartProduct}
              className="pd-add-to-cart-btn"
            >
              <FaCartPlus className="pd-cart-icon" />
              Ajouter au Panier
            </button>
          </div>
        </div>
      </div>

      <ConfirmationPopup
        isOpen={showConfirm}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setShowConfirm(false)}
      />
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default RefillProductDetails;
