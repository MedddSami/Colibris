/*import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetails.css";
import { FaCartPlus } from "react-icons/fa";

const BACKEND_URL = "http://localhost:5001";

const ProductDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/articles/${id}`);
        if (!response.ok) throw new Error("Article not found");
        const data = await response.json();
        setArticle(data);
      } catch (error) {
        console.error("Erreur lors du chargement de l'article:", error);
      }
    };

    fetchArticle();
  }, [id]);

  const handleIncrement = () => setQuantity((prev) => prev + 1);
  const handleDecrement = () => quantity > 1 && setQuantity((prev) => prev - 1);

  const handleAddCartProduct = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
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
        throw new Error("Failed to add item to cart");
      }

      const data = await response.json();
      console.log("Item added to cart:", data);
      alert("Item added to cart successfully!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Failed to add item to cart.");
    }
  };

  if (!article) return <p>Chargement...</p>;

  return (
    <div className="pd-container">
      <div className="pd-content">
        <div className="pd-left-section">
          <h1 className="pd-product-title">{article.nom}</h1>
          <div className="pd-image-container">
            <img
              src={`${BACKEND_URL}${article.photo}`}
              alt={article.nom}
              className="pd-product-image"
            />
          </div>
        </div>

        <div className="pd-right-section">
          <div className="pd-price-section">
            <h2 className="pd-price">
              {article.prix} <span className="pd-currency">dt</span>
            </h2>
          </div>

          <div className="pd-points-section">
            <p className="pd-points">Points : {article.points * quantity}</p>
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

          <div className="pd-category-section">
            <p className="pd-category">Catégorie : {article.categorie}</p>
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
    </div>
  );
};

export default ProductDetails;*/
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetails.css";
import { FaCartPlus } from "react-icons/fa";

const BACKEND_URL = "http://localhost:5001";

const ProductDetails = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(null);

  const formatCurrency = (value) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(isNaN(value) ? 0 : value);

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

  const handleAddCartProduct = async () => {
    const authToken = localStorage.getItem("authToken");
    if (!authToken) {
      setError("You must be logged in to add items to the cart.");
      return;
    }

    if ((article.quantite || 0) < quantity) {
      setError(`Cannot add to cart: insufficient stock for ${article.nom}.`);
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
      alert("Item added to cart successfully!");
      setError(null);
    } catch (error) {
      console.error("Error adding to cart:", error);
      setError(error.message);
    }
  };

  if (error && !article) return <p className="error-message">{error}</p>;
  if (!article) return <p>Chargement...</p>;

  return (
    <div className="pd-container">
      <div className="pd-content">
        <div className="pd-left-section">
          <h1 className="pd-product-title">{article.nom}</h1>
          <div className="pd-image-container">
            <img
              src={`${BACKEND_URL}${article.photo}`}
              alt={article.nom}
              className="pd-product-image"
            />
          </div>
        </div>

        <div className="pd-right-section">
          {error && <p className="error-message">{error}</p>}
          <div className="pd-price-section">
            <h2 className="pd-price">
              {formatCurrency(article.prix)}{" "}
              <span className="pd-currency">TND</span>
            </h2>
          </div>

          <div className="pd-points-section">
            <p className="pd-points">
              Points: {(article.points || 0) * quantity}
            </p>
          </div>

          <div className="pd-quantity-section">
            <p className="pd-quantity-label">
              Quantité (Stock: {article.quantite || 0})
            </p>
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
                disabled={quantity >= (article.quantite || 0)}
              >
                +
              </button>
            </div>
          </div>

          <div className="pd-description-section">
            <p className="pd-description">{article.description}</p>
          </div>

          <div className="pd-cart-section">
            <button
              onClick={handleAddCartProduct}
              className="pd-add-to-cart-btn"
              disabled={(article.quantite || 0) === 0}
            >
              <FaCartPlus className="pd-cart-icon" />
              Ajouter au Panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
