import { useState, useEffect } from "react";
import Card from "../Components/Card/Card";
import Filter from "../Components/Filter-refill/Filter";
import { getRefillArticles, checkShopAccess } from "../Api/api1";
import { getCategories } from "../Api/categories";
import { toast } from "react-toastify";
import AccessDenied from "../Components/AccessDenied/AccessDenied";
import "./RefillShop.css";

const BACKEND_URL = "http://localhost:5001";

const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  return (
    <div className="confirmation-popup">
      <div className="confirmation-popup-content">
        <p className="confirmation-popup-message">{message}</p>
        <div className="confirmation-popup-actions">
          <button className="confirmation-popup-confirm" onClick={onConfirm}>
            Confirmer
          </button>
          <button className="confirmation-popup-cancel" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

const RefillShop = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sortOption, setSortOption] = useState("default");
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilters, setActiveFilters] = useState({
    category: [],
    price: [],
  });
  const [hasAccess, setHasAccess] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    message: "",
    onConfirm: () => {},
  });
  const token = localStorage.getItem("authToken");

  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 6;
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  useEffect(() => {
    const verifyAccess = async () => {
      if (!token) {
        setHasAccess(false);
        toast.error(
          "Veuillez vous connecter pour accéder à la boutique de produits liquides.",
          {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            toastId: "refill-access-error",
          }
        );
        return;
      }
      try {
        const { canAccessShop } = await checkShopAccess(token);
        setHasAccess(canAccessShop);
      } catch (error) {
        console.error(
          "Error checking shop access:",
          error.response?.data || error.message
        );
        setHasAccess(false);
        toast.error(
          "Erreur lors de la vérification de l'accès. Veuillez réessayer.",
          {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            toastId: "refill-access-error",
          }
        );
      }
    };
    verifyAccess();
  }, [token]);

  useEffect(() => {
    if (hasAccess) {
      const fetchCategories = async () => {
        try {
          const categoryData = await getCategories();
          setCategories(categoryData);
        } catch (error) {
          console.error("Error fetching categories:", error);
          toast.error("Erreur lors du chargement des catégories.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            toastId: "categories-fetch-error",
          });
        }
      };
      fetchCategories();
    }
  }, [hasAccess]);

  useEffect(() => {
    if (hasAccess) {
      const fetchArticles = async () => {
        try {
          const data = await getRefillArticles();
          console.log("Fetched refill articles:", data);
          const mappedProducts = data.map((item) => ({
            id: item._id,
            name: item.nom,
            description: item.description,
            price: item.prix || 0,
            points: item.points || 0,
            CO2: item.CO2_refill || 0,
            image: item.photo
              ? `${BACKEND_URL}${item.photo}`
              : "/default-image.jpg",
            category: item.category?.name || "Liquides",
            stock: item.stock || 0,
          }));
          setProducts(mappedProducts);
          setFilteredProducts(mappedProducts);
          setIsLoading(false);
        } catch (error) {
          console.error("Error fetching refill products:", error);
          setIsLoading(false);
          toast.error("Erreur lors du chargement des produits.", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            toastId: "products-fetch-error",
          });
        }
      };
      fetchArticles();
    }
  }, [hasAccess]);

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

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(search) ||
          product.description.toLowerCase().includes(search)
      );
    }

    if (activeFilters.category.length > 0) {
      filtered = filtered.filter((product) =>
        activeFilters.category.includes(product.category)
      );
    }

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
    let sorted = [...filteredProducts];
    switch (sortOption) {
      case "price-asc":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.price - b.price);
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

  const handleResetSearch = () => {
    setConfirmConfig({
      title: "Confirm Reset Search",
      message: "Are you sure you want to reset your search and filters?",
      onConfirm: () => {
        setSearchTerm("");
        setActiveFilters({ category: [], price: [] });
        setShowConfirm(false);
        toast.success("Search and filters reset successfully!", {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          toastId: "reset-search-success",
        });
      },
    });
    setShowConfirm(true);
  };

  if (hasAccess === null) {
    return <div>Loading...</div>;
  }

  if (!hasAccess) {
    return <AccessDenied shopType="refill" />;
  }

  return (
    <div className="refill-shop-container">
      <div className="refill-shop-hero">
        <h1 className="refill-shop-title">Refill - Nos Liquides</h1>
        <p className="refill-shop-subtitle">
          Découvrez notre sélection de produits liquides de qualité
        </p>
      </div>

      <div className="refill-shop-controls">
        <div className="refill-shop-search">
          <input
            type="text"
            placeholder="Rechercher un produit liquide..."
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
          <Filter onFilterChange={handleFilterChange} categories={categories} />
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
                    CO2={product.CO2}
                    image={product.image}
                    category={product.category}
                    stock={product.stock}
                    isRefill={true}
                    onAddToCart={(
                      addToCartCallback,
                      name,
                      isRefill,
                      volume
                    ) => {
                      console.log(
                        "onAddToCart called with:",
                        name,
                        isRefill,
                        volume
                      );
                      setConfirmConfig({
                        title: "Confirm Add to Cart",
                        message: `Etes-vous sur d'ajouter ${name} (${volume}) à votre refill panier ?`,
                        onConfirm: async () => {
                          console.log(
                            "Confirm button clicked for:",
                            name,
                            isRefill,
                            volume
                          );
                          try {
                            if (!addToCartCallback) {
                              console.error("addToCartCallback is undefined");
                              toast.error(
                                "Erreur: Action d'ajout au panier non définie.",
                                {
                                  position: "top-right",
                                  autoClose: 3000,
                                  hideProgressBar: false,
                                  closeOnClick: true,
                                  pauseOnHover: true,
                                  draggable: true,
                                  toastId: "add-to-cart-error",
                                }
                              );
                              return;
                            }
                            await addToCartCallback();
                            console.log(
                              "addToCartCallback completed successfully"
                            );
                            toast.success(
                              `${name} (${volume}) ajouté au refill panier !`,
                              {
                                position: "top-right",
                                autoClose: 3000,
                                hideProgressBar: false,
                                closeOnClick: true,
                                pauseOnHover: true,
                                draggable: true,
                                toastId: `add-to-cart-${name}-${Date.now()}`,
                              }
                            );
                            setShowConfirm(false);
                          } catch (error) {
                            console.error("Error adding to cart:", error);
                            toast.error(
                              error.message || "Échec de l'ajout au panier.",
                              {
                                position: "top-right",
                                autoClose: 3000,
                                hideProgressBar: false,
                                closeOnClick: true,
                                pauseOnHover: true,
                                draggable: true,
                                toastId: "add-to-cart-error",
                              }
                            );
                            setShowConfirm(false);
                          }
                        },
                      });
                      setShowConfirm(true);
                    }}
                  />
                </div>
              ))
            ) : (
              <div className="no-results">
                <p>Aucun produit liquide ne correspond à votre recherche.</p>
                <button
                  className="reset-search-btn"
                  onClick={handleResetSearch}
                >
                  Réinitialiser la recherche
                </button>
              </div>
            )}
          </div>

          {!isLoading && filteredProducts.length > 0 && (
            <div className="pagination">
              <button
                onClick={prevPage}
                className="pagination-button"
                disabled={currentPage === 1}
              >
                Précédent
              </button>
              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => paginate(page)}
                      className={`pagination-number ${
                        currentPage === page ? "active" : ""
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
              </div>
              <button
                onClick={nextPage}
                className="pagination-button"
                disabled={currentPage === totalPages}
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmationPopup
        isOpen={showConfirm}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => {
          console.log("Cancel button clicked");
          setShowConfirm(false);
        }}
      />
    </div>
  );
};

export default RefillShop;
