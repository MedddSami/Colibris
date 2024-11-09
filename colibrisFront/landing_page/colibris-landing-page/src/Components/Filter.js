import React, { useState } from "react";

const categories = ["Électronique", "Vêtements", "Livres"];
const sizes = ["Petit", "Moyenne", "Grand", "Très Grand"];
const colors = ["Rouge", "Bleu", "Vert", "Noir", "Blanc"];

function Filter({ onFilterChange }) {
  const [selectedFilters, setSelectedFilters] = useState({
    category: [],
    size: [],
    color: [],
  });

  const containerStyle = {
    width: "450px",
    padding: "20px",
    borderRadius: "8px",
    border: "3px solid #39A848",
    marginLeft: "20px",
    height: "auto",
  };

  const headingStyle = {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#39A848",
    marginBottom: "25px",
  };

  const filterHeaderStyle = {
    fontSize: "16px",
    fontWeight: "bold",
    color: "#555",
    marginBottom: "10px",
  };

  const filterItemStyle = {
    marginBottom: "12px",
  };

  const labelStyle = {
    marginLeft: "8px",
    cursor: "pointer",
  };

  const checkboxStyle = {
    marginRight: "10px",
    cursor: "pointer",
  };

  const hoverStyle = {
    backgroundColor: "#e9ecef",
    padding: "5px",
    borderRadius: "4px",
  };

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>Filtrer par</h2>

      <div>
        <h4 style={filterHeaderStyle}>Catégorie</h4>
        {categories.map((category) => (
          <div key={category} style={filterItemStyle}>
            <input
              type="checkbox"
              id={`category-${category}`}
              value={category}
              checked={selectedFilters.category.includes(category)}
              style={checkboxStyle}
            />
            <label htmlFor={`category-${category}`} style={labelStyle}>
              {category}
            </label>
          </div>
        ))}
      </div>

      {/* Filtre de taille */}
      <div>
        <h4 style={filterHeaderStyle}>Taille</h4>
        {sizes.map((size) => (
          <div key={size} style={filterItemStyle}>
            <input
              type="checkbox"
              id={`size-${size}`}
              value={size}
              checked={selectedFilters.size.includes(size)}
              style={checkboxStyle}
            />
            <label htmlFor={`size-${size}`} style={labelStyle}>
              {size}
            </label>
          </div>
        ))}
      </div>

      {/* Filtre de couleur */}
      <div>
        <h4 style={filterHeaderStyle}>Couleur</h4>
        {colors.map((color) => (
          <div key={color} style={filterItemStyle}>
            <input
              type="checkbox"
              id={`color-${color}`}
              value={color}
              checked={selectedFilters.color.includes(color)}
              style={checkboxStyle}
            />
            <label htmlFor={`color-${color}`} style={labelStyle}>
              {color}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Filter;
