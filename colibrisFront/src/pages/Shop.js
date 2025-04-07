import { useState, useEffect } from "react";
import Card from "../Components/Card/Card";
import Filter from "../Components/Filter/Filter";
import { getArticles } from "../Api/articles";
import "./Shop.css";

const BACKEND_URL = "http://localhost:5001";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [sortOption, setSortOption] = useState("default");
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    category: [],
    price: [],
  });

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo({
        top: document.querySelector(".shop-products").offsetTop - 100,
        behavior: "smooth",
      });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo({
        top: document.querySelector(".shop-products").offsetTop - 100,
        behavior: "smooth",
      });
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterChange = (filters) => {
    setActiveFilters(filters);
    setCurrentPage(1);
  };

  const toggleFilter = () => {
    setIsFilterVisible(!isFilterVisible);
  };

  const applyFiltersAndSearch = () => {
    let filtered = [...products];

    // Search
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search)
      );
    }

    // Category filter (your category logic here if needed)
    // Price filter
    if (activeFilters.price.length > 0) {
      filtered = filtered.filter((product) => {
        return activeFilters.price.some((range) => {
          if (range === "201+") {
            return product.price >= 201;
          } else {
            const [min, max] = range.split("-").map(Number);
            return product.price >= min && product.price <= max;
          }
        });
      });
    }

    setFilteredProducts(filtered);
  };

  useEffect(() => {
    applyFiltersAndSearch();
  }, [searchTerm, activeFilters, products]);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const data = await getArticles();
        const mappedProducts = data.map((item) => ({
          id: item._id,
          name: item.nom,
          description: item.description,
          price: item.prix,
          points: item.points || 0,
          image: item.photo
            ? `${BACKEND_URL}${item.photo}`
            : "/default-image.jpg",
          category: item.categorie || "Autres",
        }));
        setProducts(mappedProducts);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setIsLoading(false);
      }
    };
    fetchArticles();
  }, []);

  useEffect(() => {
    let sorted = [...filteredProducts];
    switch (sortOption) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "points-desc":
        sorted.sort((a, b) => b.points - a.points);
        break;
      default:
        break;
    }
    setFilteredProducts(sorted);
    setCurrentPage(1);
  }, [sortOption]);

  return (
    <div className="shop-container">
      <div className="shop-hero">
        <h1 className="shop-title">Nos Produits</h1>
        <p className="shop-subtitle">
          Découvrez notre sélection de produits de qualité
        </p>
      </div>

      <div className="shop-controls">
        <div className="shop-search">
          <input
            type="text"
            placeholder="Rechercher un produit..."
            className="search-input"
            value={searchTerm}
            onChange={handleSearchChange}
          />
          {searchTerm && (
            <button
              className="search-clear-btn"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="shop-sort">
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="sort-select"
          >
            <option value="default">Trier par</option>
            <option value="price-asc">Prix: croissant</option>
            <option value="price-desc">Prix: décroissant</option>
            <option value="points-desc">Points: décroissant</option>
          </select>
        </div>

        <button className="filter-toggle-btn" onClick={toggleFilter}>
          {isFilterVisible ? "Masquer les filtres" : "Afficher les filtres"}
        </button>
      </div>

      <div className="shop-layout">
        <div
          className={`shop-filter ${
            isFilterVisible ? "filter-visible" : "filter-hidden"
          }`}
        >
          <Filter onFilterChange={handleFilterChange} />
        </div>

        <div className="shop-content">
          <div className="shop-products">
            {isLoading ? (
              Array(6)
                .fill()
                .map((_, index) => (
                  <div key={`skeleton-${index}`} className="shop-card skeleton">
                    <div className="skeleton-image"></div>
                    <div className="skeleton-content">
                      <div className="skeleton-title"></div>
                      <div className="skeleton-text"></div>
                      <div className="skeleton-price"></div>
                    </div>
                  </div>
                ))
            ) : currentProducts.length > 0 ? (
              currentProducts.map((product) => (
                <div key={product.id} className="shop-card">
                  <Card
                    _id={product.id}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    points={product.points}
                    image={product.image}
                    category={product.category}
                  />
                </div>
              ))
            ) : (
              <div className="no-results">
                <p>Aucun produit ne correspond à votre recherche.</p>
                <button
                  className="reset-search-btn"
                  onClick={() => {
                    setSearchTerm("");
                    setActiveFilters({ category: [], price: [] });
                  }}
                >
                  Réinitialiser la recherche
                </button>
              </div>
            )}
          </div>

          {!isLoading && filteredProducts.length > 0 && (
            <div className="pagination">
              <button onClick={prevPage} disabled={currentPage === 1}>
                Précédent
              </button>
              <span>
                Page {currentPage} sur {totalPages}
              </span>
              <button onClick={nextPage} disabled={currentPage === totalPages}>
                Suivant
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
