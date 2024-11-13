import React from "react";
import Card from "../Components/Card";
import Filter from "../Components/Filter";
import image from "../assets/images/Slide3.png";
import article from "../assets/images/article.jpg";

const Shop = () => {
  // Example product data array
  const products = [
    {
      id: 1,
      name: "Product 1",
      description: "Description of Product 1",
      price: 9.99,
      points: 50,
      image: article,
    },
    {
      id: 2,
      name: "Product 2",
      description: "Description of Product 2",
      price: 19.99,
      points: 30,
      image: article,
    },
    {
      id: 3,
      name: "Product 3",
      description: "Description of Product 1",
      price: 9.99,
      points: 50,
      image: article,
    },
    {
      id: 4,
      name: "Product 4",
      description: "Description of Product 2",
      price: 19.99,
      points: 30,
      image: article,
    },

    // Add more products as needed
  ];

  return (
    <>
      <img
        src={image}
        style={{
          height: "500px",
          width: "100vw",
        }}
      />
      <h1
        style={{
          textAlign: "center",
          margin: "50px",
          color: "#39A848",
        }}
      >
        Nos Produits
      </h1>

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
        }}
      >
        <Filter />
        <div
          style={{
            minHeight: "100vh",
            backgroundColor: "#f7fafc",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "flex-start",
            gap: "50px",
            margin: "20px",
          }}
        >
          {/* Render Cards dynamically with product data */}
          {products.map((product) => (
            <Card
              key={product.id}
              name={product.name}
              description={product.description}
              price={product.price}
              points={product.points}
              image={product.image}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default Shop;
