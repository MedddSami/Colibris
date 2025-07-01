import { useState, useEffect } from "react";
import "./Filter.css";

const pointsOptions = [
  { id: "10", name: "10 point", count: 0 },
  { id: "20", name: "20 points", count: 0 },
  { id: "30", name: "30 points", count: 0 },
  { id: "30+", name: "30+ points", count: 0 },
];

const priceRanges = [
  { id: "0-50", name: "0 - 50DT" },
  { id: "51-100", name: "51 - 100DT" },
  { id: "101-200", name: "101 - 200DT" },
  { id: "201+", name: "200DT et plus" },
];

function Filter({ onFilterChange = () => {}, products = [] }) {
  const [selectedFilters, setSelectedFilters] = useState({
    points: [],
    price: [],
    name: "",
  });

  const [expandedSections, setExpandedSections] = useState({
    points: true,
    price: true,
    search: true,
  });

  // Calculer le nombre de produits par catégorie de points
  useEffect(() => {
    if (products.length > 0) {
      pointsOptions.forEach((option) => {
        option.count = products.filter((product) => {
          if (option.id === "4+") {
            return product.points >= 4;
          } else {
            return product.points === parseInt(option.id);
          }
        }).length;
      });
    }
  }, [products]);

  const handleFilterChange = (filterType, value) => {
    setSelectedFilters((prev) => {
      let newValue;

      if (filterType === "name") {
        newValue = { ...prev, name: value };
      } else {
        const isSelected = prev[filterType].includes(value);
        newValue = {
          ...prev,
          [filterType]: isSelected
            ? prev[filterType].filter((item) => item !== value)
            : [...prev[filterType], value],
        };
      }

      onFilterChange(newValue);
      return newValue;
    });
  };

  const handleNameChange = (e) => {
    handleFilterChange("name", e.target.value);
  };

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const clearAllFilters = () => {
    const resetFilters = {
      points: [],
      price: [],
      name: "",
    };
    setSelectedFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const activeFiltersCount =
    selectedFilters.points.length +
    selectedFilters.price.length +
    (selectedFilters.name ? 1 : 0);

  return (
    <div className="filter-container">
      <div className="filter-header-refill">
        <h2>Filtrer les produits</h2>
        {activeFiltersCount > 0 && (
          <button className="clear-filters-btn" onClick={clearAllFilters}>
            Réinitialiser ({activeFiltersCount})
          </button>
        )}
      </div>

      {/* Points Filter */}
      <div className="filter-section">
        <div
          className="filter-section-header"
          onClick={() => toggleSection("points")}
        >
          <h3>Points</h3>
          <span
            className={`chevron ${expandedSections.points ? "down" : "right"}`}
          >
            ›
          </span>
        </div>
        {expandedSections.points && (
          <div className="filter-section-content">
            {pointsOptions.map((option) => (
              <div key={option.id} className="filter-item">
                <label className="checkbox-container">
                  <input
                    type="checkbox"
                    checked={selectedFilters.points.includes(option.id)}
                    onChange={() => handleFilterChange("points", option.id)}
                  />
                  <span className="checkmark"></span>
                  <span className="filter-label">
                    {option.name}
                    <span className="filter-count">{option.count}</span>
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
    </div>
  );
}

export default Filter;
