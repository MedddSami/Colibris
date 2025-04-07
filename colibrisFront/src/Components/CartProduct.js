/*import React, { useEffect, useState } from "react";
import axios from "axios";
import "./style.css";

const CartProduct = ({ product, onRemove, onIncrease, onDecrease }) => {
  const [imageUrl, setImageUrl] = useState(""); // State to store the image URL

  // Fetch the image URL based on the product.product.article's photo field
  useEffect(() => {
    if (product.article?.photo) {
      setImageUrl(`http://localhost:5001${product.article.photo}`);
    }
    console.log(product.article?.photo); // For debugging
  }, [product.article]);
  const total = (product.article?.prix ?? 0) * (product?.quantity ?? 0);

  const formatPrice = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";
  const formatTotal = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";
  console.log(product.article); // For debugging

  return (
    <div className="cart-product-row">
      <div className="cart-product">
        
        <img
          src={imageUrl || "/path/to/default-image.jpg"}
          alt={product.article?.nom || "Product"}
        />
        <div>
          <p className="cart-product-name">
            {product.article?.nom || "Unknown Product"}
          </p>
          <button
            className="cart-product-remove"
            onClick={() => onRemove(product.article?._id)}
          >
            Remove
          </button>
        </div>
      </div>
      <p className="cart-product-price">
        ${formatPrice(product.article?.prix)}
      </p>
      <div className="cart-product-quantity">
        <div className="quantity-control">
          <button onClick={() => onDecrease(product.article?._id)}>-</button>
          <span>{product?.quantity || 0}</span>
          <button onClick={() => onIncrease(product.article?._id)}>+</button>
        </div>
      </div>
      <p className="cart-product-total">${formatTotal(total)}</p>
      <p className="cart-product-points">
        {product.article?.points || 0} points
      </p>
    </div>
  );
};

export default CartProduct;*/

import React, { useEffect, useState } from "react";
import "./style.css";
const CartProduct = ({ product, onRemove, onIncrease, onDecrease }) => {
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (product.article?.photo) {
      setImageUrl(
        product.article.photo.startsWith("/uploads")
          ? `http://localhost:5001${product.article.photo}`
          : product.article.photo
      );
    }
  }, [product.article]);

  const total = (product.article?.prix ?? 0) * (product?.quantity ?? 0);

  const formatPrice = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";
  const formatTotal = (value) =>
    typeof value === "number" && !isNaN(value) ? value.toFixed(2) : "0.00";

  return (
    <div className="cart-product-row">
      <div className="cart-product">
        <img
          src={imageUrl || "/placeholder.svg"}
          alt={product.article?.nom || "Product"}
        />
        <div>
          <p className="cart-product-name">
            {product.article?.nom || "Unknown Product"}
          </p>
          <button
            className="cart-product-remove"
            onClick={() => onRemove(product.article?._id)}
          >
            Remove
          </button>
        </div>
      </div>
      <p className="cart-product-price">
        ${formatPrice(product.article?.prix)}
      </p>
      <div className="cart-product-quantity">
        <div className="quantity-control">
          <button onClick={() => onDecrease(product.article?._id)}>-</button>
          <span>{product?.quantity || 0}</span>
          <button onClick={() => onIncrease(product.article?._id)}>+</button>
        </div>
      </div>
      <p className="cart-product-total">${formatTotal(total)}</p>
      <p className="cart-product-points">
        {product.article?.points || 0} points
      </p>
    </div>
  );
};

export default CartProduct;
