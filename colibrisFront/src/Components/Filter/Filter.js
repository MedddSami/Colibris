import { useState, useEffect } from "react";
import "./Filter.css";
import { getCategories } from "../../Api/categories";

const pointsOptions = [
  { id: "10", name: "10 points", count: 0 },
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
  const [categories, setCategories] = useState([]);
  const [selectedFilters, setSelectedFilters] = useState({
    category: [],
    points: [],
    price: [],
    name: "",
  });
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    points: true,
    price: true,
    search: true,
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log("Fetching categories...");
        const data = await getCategories();
        console.log("Fetched categories:", data);
        const mappedCategories = data.map((cat) => ({
          id: cat._id,
          name: cat.name,
          count: products.filter((product) => product.categoryId === cat._id)
            .length,
        }));
        console.log("Mapped categories:", mappedCategories);
        setCategories(mappedCategories);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setError("Impossible de charger les catégories.");
      }
    };
    fetchCategories();
  }, [products]);

  useEffect(() => {
    console.log("Products updated:", products);
    if (products.length > 0) {
      pointsOptions.forEach((option) => {
        option.count = products.filter((product) => {
          if (option.id === "30+") {
            return product.points >= 30;
          } else {
            return product.points === parseInt(option.id);
          }
        }).length;
      });
      setCategories((prev) =>
        prev.map((cat) => ({
          ...cat,
          count: products.filter((product) => product.categoryId === cat.id)
            .length,
        }))
      );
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

      console.log("Filter changed:", newValue);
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
      category: [],
      points: [],
      price: [],
      name: "",
    };
    setSelectedFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const activeFiltersCount =
    selectedFilters.category.length +
    selectedFilters.points.length +
    selectedFilters.price.length +
    (selectedFilters.name ? 1 : 0);

  return (
    <div className="filter-container">
      <div className="filter-header">
        <h2>Filtrer les produits</h2>
        {activeFiltersCount > 0 && (
          <button className="clear-filters-btn" onClick={clearAllFilters}>
            Réinitialiser ({activeFiltersCount})
          </button>
        )}
      </div>

      {error && <p className="filter-error-message">{error}</p>}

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
            {categories.length === 0 ? (
              <p>Aucune catégorie disponible.</p>
            ) : (
              categories.map((category) => (
                <div key={category.id} className="filter-item">
                  <label className="checkbox-container">
                    <input
                      type="checkbox"
                      checked={selectedFilters.category.includes(category.id)}
                      onChange={() =>
                        handleFilterChange("category", category.id)
                      }
                    />
                    <span className="checkmark"></span>
                    <span className="filter-label">{category.name}</span>
                  </label>
                </div>
              ))
            )}
          </div>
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
                    <span className="filter-count">({option.count})</span>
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
