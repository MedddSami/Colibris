import React, { useState } from "react";
import CartProduct from "../../Components/CartProduct";
import "./Cart.css";
import article from "../../assets/images/article.jpg";

const Cart = () => {
  // Sample product data with points field added
  const initialProductCartItems = [
    {
      _id: "1",
      name: "Lorem Ipsum",
      image: article,
      category: "Category 1",
      qty: 1,
      total: 9.99,
      price: 9.99,
      points: 10,
    },
    {
      _id: "2",
      name: "Lorem Ipsum",
      image: article,
      category: "Category 1",
      qty: 1,
      total: 9.99,
      price: 9.99,
      points: 15,
    },
  ];

  const [productCartItem, setProductCartItem] = useState(
    initialProductCartItems
  );

  const handleRemove = (id) => {
    setProductCartItem(productCartItem.filter((product) => product._id !== id));
  };

  const handleIncrease = (id) => {
    setProductCartItem(
      productCartItem.map((product) =>
        product._id === id
          ? {
              ...product,
              qty: product.qty + 1,
              total: (product.qty + 1) * product.price,
            }
          : product
      )
    );
  };

  // Handle decrease quantity
  const handleDecrease = (id) => {
    setProductCartItem(
      productCartItem.map((product) =>
        product._id === id && product.qty > 1
          ? {
              ...product,
              qty: product.qty - 1,
              total: (product.qty - 1) * product.price,
            }
          : product
      )
    );
  };

  // Calculate the final total and points
  const finalTotal = productCartItem.reduce(
    (acc, product) => acc + product.total,
    0
  );
  const totalPoints = productCartItem.reduce(
    (acc, product) => acc + product.qty * product.points,
    0
  );

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your cart items</h2>

      <div className="cart-table">
        {productCartItem.map((product) => (
          <CartProduct
            key={product._id}
            product={product}
            onRemove={handleRemove}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
          />
        ))}

        {/* Display the final total and total points */}
        <div className="cart-final-total">
          <span>Final Total:</span>
          <span>${finalTotal.toFixed(2)}</span>
        </div>
        <div className="cart-final-total">
          <span>Total Points:</span>
          <span>{totalPoints}</span>
        </div>

        <div className="cart-summary">
          <button className="checkout-button">Check-out</button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
