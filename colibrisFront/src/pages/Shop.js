import React, { useState, useEffect } from "react";
import Card from "../Components/Card";
import Filter from "../Components/Filter";
import { getArticles } from "../Api/articles"; // Import API function

const BACKEND_URL = "http://localhost:5001"; // Backend URL

const Shop = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await getArticles();
        setProducts(data); // Store products in state
      } catch (error) {
        console.error("Failed to fetch products:", error);
      }
    };
    fetchProducts();
  }, []);

  return (
    <>
      <h1 style={{ textAlign: "center", margin: "50px", color: "#39A848" }}>
        Nos Produits
      </h1>

      <div style={{ display: "flex", alignItems: "flex-start" }}>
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
          {products.length > 0 ? (
            products.map((product) => (
              <Card
                key={product._id}
                _id={product._id} // Pass _id to Card
                name={product.nom}
                description={product.description}
                price={product.prix}
                image={
                  product.photo
                    ? `${BACKEND_URL}${product.photo}`
                    : "/default-image.jpg"
                }
              />
            ))
          ) : (
            <p style={{ textAlign: "center", color: "gray" }}>
              Aucun produit disponible.
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default Shop;
