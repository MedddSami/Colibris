import React from "react";
import "./style.css";
import article from "../assets/images/article.jpg";
import { Link } from "react-router-dom";

const Card = () => {
  return (
    <div className="card-container">
      <>
        <Link to="/product-details" className="image-container">
          <img src={article} className="image-card" alt="product" />
        </Link>
        <h2 className="name">Nom</h2>
        <p>Description</p>
        <p style={{ color: "#39a848" }}>
          <span>9.99dt</span>
        </p>
        <button className="add-cart-button">Acheter Maintenant</button>
      </>
    </div>
  );
};

export default Card;
