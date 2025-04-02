/*import React from "react";
import "./style.css";
import { Link } from "react-router-dom";

const Card = ({ _id, name, description, price, points, image }) => {
  return (
    <div className="card-container">
      <Link
        to={`/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: "#39a848" }}>
        <span>{price.toFixed(2)}dt</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points}
      </p>
      <button className="add-cart-button">Add to cart</button>
    </div>
  );
};

export default Card;*/

import React from "react";
import "./style.css";
import { Link } from "react-router-dom";

const BACKEND_URL = "http://localhost:5001"; // Adjust according to your backend

const Card = ({ _id, name, description, price, points, image }) => {
  // Function to add item to cart
  const handleAddToCart = async () => {
    const authToken = localStorage.getItem("authToken"); // Retrieve user token
    if (!authToken) {
      alert("You must be logged in to add items to the cart.");
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`, // Send token for authentication
        },
        body: JSON.stringify({
          articleId: _id,
          quantity: 1, // Default to 1 when adding a product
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

  return (
    <div className="card-container">
      <Link
        to={`/product/${_id}`}
        style={{ textDecoration: "none", color: "inherit" }}
        className="image-container"
      >
        <img src={image} className="image-card" alt={name} />
      </Link>
      <h2 className="name">{name}</h2>
      <p>{description}</p>
      <p style={{ color: "#39a848" }}>
        <span>{price.toFixed(2)}dt</span>
      </p>
      <p
        className="product-points"
        style={{ color: "#374151", fontSize: "1rem" }}
      >
        Points: {points}
      </p>
      <button className="add-cart-button" onClick={handleAddToCart}>
        Add to cart
      </button>
    </div>
  );
};

export default Card;
