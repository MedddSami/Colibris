import React from "react";
import "./style.css";
import { Link } from "react-router-dom";

const Card = ({ name, description, price, points, image }) => {
  return (
    <div className="card-container">
      <Link to="/product-details" className="image-container">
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
      <button className="add-cart-button">Acheter Maintenant</button>
    </div>
  );
};

export default Card;
