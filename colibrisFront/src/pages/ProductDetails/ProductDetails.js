import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetails.css";
import { FaCartPlus } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BACKEND_URL = "http://localhost:5001";

const ProductDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    message: "",
    onConfirm: () => {},
  });

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      currencyDisplay: "symbol",
    })
      .format(isNaN(value) ? 0 : value)
      .replace("TND", "DT");

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/articles/${id}`);
        if (!response.ok) throw new Error("Article not found");
        const data = await response.json();
        if (data.prix === undefined || data.quantite === undefined) {
          throw new Error("Invalid article data: missing price or stock");
        }
        setArticle(data);
      } catch (error) {
        console.error("Erreur lors du chargement de l'article:", error);
        setError(error.message);
      }
    };

    fetchArticle();
  }, [id]);

  const handleIncrement = () => {
    if (article && (article.quantite || 0) > quantity) {
      setQuantity((prev) => prev + 1);
      setError(null);
    } else {
      setError("Cannot increase quantity: insufficient stock.");
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
      setError(null);
    }
  };

  const handleAddCartProduct = () => {
    setConfirmConfig({
      message: `Voulez-vous ajouter ${article.nom} x${quantity} à votre panier ?`,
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
        "Vous devez être connecté pour ajouter un article au panier."
      );
      return;
    }

    if ((article.quantite || 0) < quantity) {
      toast.error(`Pas en stock ${article.nom}.`);
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          articleId: article._id,
          quantity: quantity,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add item to cart");
      }

      const data = await response.json();
      console.log("Item added to cart:", data);
      toast.success("Article ajouté au panier avec succès !");
      setError(null);
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error(error.message);
      setError(error.message);
    }
  };

  if (error && !article) return <p className="pds-error-message">{error}</p>;
  if (!article) return <p>Chargement...</p>;

  return (
    <div className="pds-container">
      <div className="pds-content">
        <div className="pds-left-section">
          <h1 className="pds-product-title">{article.nom}</h1>
          <div className="pds-image-container">
            <img
              src={`${BACKEND_URL}${article.photo}`}
              alt={article.nom}
              className="pds-product-image"
            />
          </div>
        </div>

        <div className="pds-right-section">
          {error && <p className="pds-error-message">{error}</p>}
          <div className="pds-price-section">
            <h2 className="pds-price">{formatCurrency(article.prix)}</h2>
          </div>

          <div className="pds-points-section">
            <p className="pds-points">
              <span className="pds-label">Points:</span>{" "}
              {(article.points || 0) * quantity}
            </p>
            <p className="pds-co2">
              <span className="pds-label">CO2 économisé:</span>{" "}
              {(article.CO2 || 0) * quantity} kg
            </p>
            <p className="pds-category">
              <span className="pds-label">Catégorie:</span>{" "}
              {article.category?.name || "Autres"}
            </p>
          </div>

          <div className="pds-quantity-section">
            <p className="pds-quantity-label">
              Quantité (Stock: {article.quantite || 0})
            </p>
            <div className="pds-quantity-controls">
              <button
                className="pds-quantity-btn pds-decrement"
                onClick={handleDecrement}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="pds-quantity-value">{quantity}</span>
              <button
                className="pds-quantity-btn pds-increment"
                onClick={handleIncrement}
                disabled={quantity >= (article.quantite || 0)}
              >
                +
              </button>
            </div>
          </div>

          <div className="pds-description-section">
            <p className="pds-description">{article.description}</p>
          </div>

          <div className="pds-cart-section">
            <button
              onClick={handleAddCartProduct}
              className="pds-add-to-cart-btn"
              disabled={article.quantite === 0}
            >
              <FaCartPlus className="pds-cart-icon" />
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

// Confirmation Popup Component
const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="pds-confirmation-popup">
      <div className="pds-confirmation-popup-content">
        <p className="pds-confirmation-popup-message">{message}</p>
        <div className="pds-confirmation-popup-actions">
          <button
            className="pds-confirmation-popup-confirm"
            onClick={onConfirm}
          >
            Confirmer
          </button>
          <button className="pds-confirmation-popup-cancel" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
