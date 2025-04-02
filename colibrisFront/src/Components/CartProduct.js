import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.css";

const CartProduct = ({ article, onRemove, onIncrease, onDecrease }) => {
  const [imageUrl, setImageUrl] = useState(""); // State to store the image URL

  // Fetch the image URL based on the article's photo field
  useEffect(() => {
    if (article?.photo) {
      setImageUrl(`http://localhost:5001${article.photo}`);
    }
    console.log(article?.photo); // For debugging
  }, [article]);

  const formatPrice = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";
  const formatTotal = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";
  console.log(article); // For debugging

  return (
    <div className="cart-product-row">
      <div className="cart-product">
        {/* Display image or fallback if imageUrl is empty */}
        <img
          src={imageUrl || "/path/to/default-image.jpg"}
          alt={article?.nom || "Product"}
        />
        <div>
          <p className="cart-product-name">
            {article?.nom || "Unknown Product"}
          </p>
          <button
            className="cart-product-remove"
            onClick={() => onRemove(article?._id)}
          >
            Remove
          </button>
        </div>
      </div>
      <p className="cart-product-price">${formatPrice(article?.prix)}</p>
      <div className="cart-product-quantity">
        <div className="quantity-control">
          <button onClick={() => onDecrease(article?._id)}>-</button>
          <span>{article?.quantite || 0}</span>
          <button onClick={() => onIncrease(article?._id)}>+</button>
        </div>
      </div>
      <p className="cart-product-total">${formatTotal(article?.total)}</p>
      <p className="cart-product-points">{article?.points || 0} points</p>
    </div>
  );
};

export default CartProduct;
