import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./ProductDetails.css";
import { FaCartPlus } from "react-icons/fa";

const BACKEND_URL = "http://localhost:5001"; // Backend URL

const ProductDetails = () => {
  const { id } = useParams(); // Get ID from URL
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
        console.error("Error fetching article:", error);
      }
    };
    fetchArticle();
  }, [id]);

  const handleIncrement = () => setQuantity(quantity + 1);
  const handleDecrement = () => quantity > 1 && setQuantity(quantity - 1);
  const handleAddCartProduct = () =>
    console.log(`Ajouté ${quantity} article(s) au panier`);

  if (!article) return <p>Chargement...</p>;

  return (
    <div className="product-container">
      <div className="product-image">
        <h2>{article.nom}</h2>
        <img src={`${BACKEND_URL}${article.photo}`} alt="Produit" />
      </div>
      <div
        style={{
          gap: "30px",
          display: "flex",
          marginTop: "50px",
          alignItems: "flex-start",
        }}
      >
        <div className="product-details">
          <p className="product-price">
            <span>{article.prix}</span> <span>dt</span>
          </p>
          <div>
            <p>Quantité</p>
            <div className="quantity-selector">
              <button
                className="quantity-button"
                onClick={handleDecrement}
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="quantity">{quantity}</span>
              <button className="quantity-button" onClick={handleIncrement}>
                +
              </button>
            </div>
          </div>
        </div>
        <div className="product-description-container">
          <p className="product-description">{article.description}</p>
          <div className="button-group">
            <button onClick={handleAddCartProduct} className="button">
              <FaCartPlus />
              Ajouter au Panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
