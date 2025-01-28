import React, { useState } from "react";
import "./ProductDetails.css";
import article from "../../assets/images/article.jpg";
import { FaCartPlus } from "react-icons/fa";

const productDisplay = {
  image: article,
  name: "Nom du Produit",
  category: "Catégorie du Produit",
  price: "100",
  description:
    "Ceci est une description détaillée du produit. Ceci est une description détaillée du produit.  ",
};

const ProductDetails = () => {
  const [quantity, setQuantity] = useState(1);

  const handleIncrement = () => {
    setQuantity((prevQuantity) => prevQuantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((prevQuantity) => prevQuantity - 1);
    }
  };

  const handleAddCartProduct = () => {
    console.log(`Ajouté ${quantity} article(s) au panier`);
  };

  return (
    <div className="product-container">
      <div className="product-image">
        <h2>{productDisplay.name}</h2>
        <img src={productDisplay.image} alt="Produit" />
      </div>
      <div style={{ gap: "30px", display: "flex", marginTop: "50px", alignItems: "flex-start" }}>
        <div className="product-details">
          <p className="product-price">
            <span>{productDisplay.price}</span>
            <span> dt</span>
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
          <p className="product-description">{productDisplay.description}</p>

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