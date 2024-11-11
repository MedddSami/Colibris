import React, { useState } from "react";

const categories = ["Électronique", "Vêtements", "Livres"];
const priceRanges = ["0-50", "51-100", "101-200", "200+"];

function Filter({ onFilterChange }) {
  const [selectedFilters, setSelectedFilters] = useState({
    category: [],
    price: [],
  });

  const handleFilterChange = (filterType, value) => {
    setSelectedFilters((prevFilters) => {
      const isSelected = prevFilters[filterType].includes(value);
      const newFilters = isSelected
        ? prevFilters[filterType].filter((item) => item !== value)
        : [...prevFilters[filterType], value];

      const updatedFilters = {
        ...prevFilters,
        [filterType]: newFilters,
      };

      onFilterChange(updatedFilters); // Call the parent function with updated filters
      return updatedFilters;
    });
  };

  const containerStyle = {
    width: "200px",
    padding: "20px",
    borderRadius: "8px",
    border: "3px solid #39A848",
    marginLeft: "20px",
    height: "auto",
    justifyContent: "center",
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

  return (
    <div style={containerStyle}>
      <h2 style={headingStyle}>Filtrer par</h2>

      {/* Category Filter */}
      <div>
        <h4 style={filterHeaderStyle}>Catégorie</h4>
        {categories.map((category) => (
          <div key={category} style={filterItemStyle}>
            <input
              type="checkbox"
              id={`category-${category}`}
              value={category}
              checked={selectedFilters.category.includes(category)}
              onChange={() => handleFilterChange("category", category)}
              style={checkboxStyle}
            />
            <label htmlFor={`category-${category}`} style={labelStyle}>
              {category}
            </label>
          </div>
        ))}
      </div>

      {/* Price Filter */}
      <div>
        <h4 style={filterHeaderStyle}>Prix</h4>
        {priceRanges.map((priceRange) => (
          <div key={priceRange} style={filterItemStyle}>
            <input
              type="checkbox"
              id={`price-${priceRange}`}
              value={priceRange}
              checked={selectedFilters.price.includes(priceRange)}
              onChange={() => handleFilterChange("price", priceRange)}
              style={checkboxStyle}
            />
            <label htmlFor={`price-${priceRange}`} style={labelStyle}>
              {priceRange}€
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Filter;
