import { useState } from "react";
import "./Filter.css";

// Sample data - in a real app, this might come from props or an API
const categories = [
  { id: "electronics", name: "Électronique", count: 12 },
  { id: "clothing", name: "Vêtements", count: 8 },
  { id: "books", name: "Livres", count: 5 },
  { id: "home", name: "Maison & Jardin", count: 7 },
  { id: "sports", name: "Sports & Loisirs", count: 4 },
];

const priceRanges = [
  { id: "0-50", name: "0 - 50dt" },
  { id: "51-100", name: "51 - 100dt" },
  { id: "101-200", name: "101 - 200dt" },
  { id: "201+", name: "200dt et plus" },
];

function Filter({ onFilterChange = () => {} }) {
  const [selectedFilters, setSelectedFilters] = useState({
    category: [],
    price: [],
  });

  const [expandedSections, setExpandedSections] = useState({
    category: true,
    price: true,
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

      // Call the parent function with updated filters
      onFilterChange(updatedFilters);
      return updatedFilters;
    });
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const clearAllFilters = () => {
    const emptyFilters = {
      category: [],
      price: [],
    };
    setSelectedFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  // Count total active filters
  const activeFiltersCount =
    selectedFilters.category.length + selectedFilters.price.length;

  return (
    <div className="filter-container">
      <div className="filter-header">
        <h2>Filtrer par</h2>
        {activeFiltersCount > 0 && (
          <button className="clear-filters-btn" onClick={clearAllFilters}>
            Effacer tout
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="filter-section">
        <div
          className="filter-section-header"
          onClick={() => toggleSection("category")}
        >
          <h3>Catégorie</h3>
          <span
            className={`chevron ${
              expandedSections.category ? "down" : "right"
            }`}
          >
            ›
          </span>
        </div>

        {expandedSections.category && (
          <div className="filter-section-content">
            {categories.map((category) => (
              <div key={category.id} className="filter-item">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    id={`category-${category.id}`}
                    checked={selectedFilters.category.includes(category.id)}
                    onChange={() => handleFilterChange("category", category.id)}
                  />
                  <span className="checkmark"></span>
                  <span className="filter-label">
                    {category.name}
                    <span className="filter-count">{category.count}</span>
                  </span>
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price Filter */}
      <div className="filter-section">
        <div
          className="filter-section-header"
          onClick={() => toggleSection("price")}
        >
          <h3>Prix</h3>
          <span
            className={`chevron ${expandedSections.price ? "down" : "right"}`}
          >
            ›
          </span>
        </div>

        {expandedSections.price && (
          <div className="filter-section-content">
            {priceRanges.map((range) => (
              <div key={range.id} className="filter-item">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    id={`price-${range.id}`}
                    checked={selectedFilters.price.includes(range.id)}
                    onChange={() => handleFilterChange("price", range.id)}
                  />
                  <span className="checkmark"></span>
                  <span className="filter-label">{range.name}</span>
                </label>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Apply Filters Button (Mobile) */}
      <button className="apply-filters-btn">
        Appliquer les filtres
        {activeFiltersCount > 0 && (
          <span className="filter-badge">{activeFiltersCount}</span>
        )}
      </button>
    </div>
  );
}

export default Filter;
