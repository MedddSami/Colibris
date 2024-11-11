import React from "react";
import "./style.css";

const CartProduct = ({ product, onRemove, onIncrease, onDecrease }) => {
  return (
    <div className="cart-product-row">
      <div className="cart-product">
        <img src={product.image} alt={product.name} />
        <div>
          <p className="cart-product-name">{product.name}</p>
          <button
            className="cart-product-remove"
            onClick={() => onRemove(product._id)}
          >
            Remove
          </button>
        </div>
      </div>
      <p className="cart-product-price">${product.price.toFixed(2)}</p>
      <div className="cart-product-quantity">
        <div className="quantity-control">
          <button onClick={() => onDecrease(product._id)}>-</button>
          <span>{product.qty}</span>
          <button onClick={() => onIncrease(product._id)}>+</button>
        </div>
      </div>
      <p className="cart-product-total">${product.total.toFixed(2)}</p>
      <p className="cart-product-points">
        {product.points} points {/* Display points for this product */}
      </p>
    </div>
  );
};

export default CartProduct;
