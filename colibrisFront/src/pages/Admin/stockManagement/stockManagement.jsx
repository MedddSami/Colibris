import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Tag, X, Upload } from "lucide-react";
import "./stockManagement.css";
import { getArticles, createArticle, deleteArticle, updateArticle } from "../../../Api/articles";
import { getCategories } from "../../../Api/categories";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const StockManagement = () => {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

  // Pagination state for articles
  const [currentArticlePage, setCurrentArticlePage] = useState(1);
  const [articlesPerPage] = useState(5);

  // Pagination state for categories
  const [currentCategoryPage, setCurrentCategoryPage] = useState(1);
  const [categoriesPerPage] = useState(5);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const data = await getArticles();
        setArticles(data);
      } catch (error) {
        console.error("Failed to fetch articles:", error);
        setError("Failed to load articles.");
      }
    };
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        setError("Failed to load categories.");
      }
    };
    fetchArticles();
    fetchCategories();
  }, []);

  const [editingArticle, setEditingArticle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const ajouterArticle = async (article) => {
    try {
      if (!article.nom || !article.quantite || !article.prix || (!article.photo && !editingArticle) || !article.category) {
        setError("Name, quantity, price, photo, and category are required.");
        return;
      }
      if (article.type === "code" && (!article.plateforme || !article.code)) {
        setError("Platform and code are required for code-type articles.");
        return;
      }

      const formData = new FormData();
      for (const key in article) {
        if (key !== "preview" && article[key] !== null && article[key] !== undefined) {
          formData.append(key, article[key]);
        }
      }
      console.log("Sending Updated Article Data:");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }

      const newArticle = await createArticle(formData, token);
      if (newArticle) {
        const data = await getArticles();
        setArticles(data);
        setShowForm(false);
        setError(null);
        toast.success("Article ajouté avec succès !");
        setCurrentArticlePage(1); // Reset to first page after adding
      }
    } catch (error) {
      console.error("Error creating article:", error);
      setError(error.response?.data?.message || "Error creating article.");
      toast.error(error.response?.data?.message || "Erreur lors de l'ajout.");
    }
  };

  const modifierArticle = async (article) => {
    try {
      if (!article.nom || !article.quantite || !article.prix || !article.category) {
        setError("Name, quantity, price, and category are required.");
        return;
      }
      if (article.type === "code" && (!article.plateforme || !article.code)) {
        setError("Platform and code are required for code-type articles.");
        return;
      }

      const formData = new FormData();
      for (const key in article) {
        if (key !== "preview" && article[key] !== null && article[key] !== undefined) {
          formData.append(key, article[key]);
        }
      }

      const updatedArticle = await updateArticle(article._id, formData, token);
      setArticles((prevArticles) =>
        prevArticles.map((a) => (a._id === article._id ? updatedArticle : a))
      );
      setEditingArticle(null);
      setShowForm(false);
      setError(null);
      toast.success("Article modifié avec succès !");
    } catch (error) {
      console.error("Failed to update article:", error);
      setError(error.response?.data?.message || "Error updating article.");
      toast.error(error.response?.data?.message || "Erreur lors de la modification.");
    }
  };

  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    message: "",
    onConfirm: () => { },
  });

  const ArticleForm = ({ article, onSubmit }) => {
    const [formData, setFormData] = useState(
      article || {
        nom: "",
        type: "produit",
        description: "",
        quantite: 0,
        prix: 0,
        points: 0,
        CO2: 0,
        photo: null,
        preview: null,
        plateforme: "",
        code: "",
        category: "",
      }
    );

    useEffect(() => {
      if (article) {
        setFormData({
          ...article,
          preview: article.photo ? `${BACKEND_URL}${article.photo}` : null,
          category: article.category?._id || "",
        });
      }
    }, [article]);

    const handleCancel = () => {
      setShowForm(false);
      setEditingArticle(null);
      setError(null);
    };

    const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setFormData({
          ...formData,
          photo: file,
          preview: URL.createObjectURL(file),
        });
      }
    };

    return (
      <div className="sm-modal">
        <div className="sm-modal-content">
          <div className="sm-modal-header">
            <h3>{article ? "Modifier l'article" : "Ajouter un article"}</h3>
            <button className="sm-close-btn" onClick={handleCancel}>
              <X size={18} />
            </button>
          </div>

          <div className="sm-modal-body">
            {error && <p className="sm-error-message">{error}</p>}

            <form
              className="sm-article-form"
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
            >
              <div className="sm-form-group">
                <label>
                  Type <span className="sm-required">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="produit">Produit</option>
                  <option value="code">Code de réduction</option>
                </select>
              </div>

              <div className="sm-form-group">
                <label>
                  Catégorie <span className="sm-required">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm-form-group">
                <label>
                  Photo {!editingArticle && <span className="sm-required">*</span>}
                </label>
                <div className="sm-image-upload-container">
                  <label className="sm-image-upload-label">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sm-image-upload-input"
                      required={!editingArticle && !formData.preview}
                    />
                    <div className="sm-image-upload-content">
                      {formData.preview ? (
                        <>
                          <img
                            src={formData.preview}
                            alt="Preview"
                            className="sm-preview-image"
                          />
                          <button
                            type="button"
                            className="sm-remove-image-btn"
                            onClick={() =>
                              setFormData({ ...formData, photo: null, preview: null })
                            }
                          >
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        <div className="sm-upload-placeholder">
                          <Upload size={24} />
                          <span>Upload an image</span>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              </div>

              <div className="sm-form-row">
                <div className="sm-form-group">
                  <label>
                    Nom <span className="sm-required">*</span>
                  </label>
                  <input
                    placeholder="Nom de l'article"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                  />
                </div>
                <div className="sm-form-group">
                  <label>
                    Quantité <span className="sm-required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Quantité"
                    value={formData.quantite}
                    onChange={(e) =>
                      setFormData({ ...formData, quantite: Number(e.target.value) })
                    }
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="sm-form-row">
                <div className="sm-form-group">
                  <label>
                    Prix <span className="sm-required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Prix (TND)"
                    value={formData.prix}
                    onChange={(e) =>
                      setFormData({ ...formData, prix: Number(e.target.value) })
                    }
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div className="sm-form-group">
                  <label>Points</label>
                  <input
                    type="number"
                    placeholder="Points"
                    value={formData.points}
                    onChange={(e) =>
                      setFormData({ ...formData, points: Number(e.target.value) })
                    }
                    min="0"
                  />
                </div>
              </div>

              <div className="sm-form-group">
                <label>Description</label>
                <input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </div>

              <div className="sm-form-group">
                <label>CO2 (kg)</label>
                <input
                  type="number"
                  placeholder="CO2 (kg)"
                  value={formData.CO2}
                  onChange={(e) => setFormData({ ...formData, CO2: Number(e.target.value) })}
                  min="0"
                  step="0.01"
                />
              </div>

              {formData.type === "code" && (
                <div className="sm-form-row">
                  <div className="sm-form-group">
                    <label>
                      Plateforme <span className="sm-required">*</span>
                    </label>
                    <input
                      placeholder="Plateforme"
                      value={formData.plateforme || ""}
                      onChange={(e) => setFormData({ ...formData, plateforme: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm-form-group">
                    <label>
                      Code <span className="sm-required">*</span>
                    </label>
                    <input
                      placeholder="Code"
                      value={formData.code || ""}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="sm-action-buttons">
                <button type="submit" className="sm-submit-btn">
                  {article ? "Modifier" : "Ajouter"}
                </button>
                <button type="button" className="sm-cancel-btn" onClick={handleCancel}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;
    return (
      <div className="sm-confirmation-popup">
        <div className="sm-confirmation-popup-content">
          <p className="sm-confirmation-popup-message">{message}</p>
          <div className="sm-confirmation-popup-actions">
            <button className="sm-confirmation-popup-confirm" onClick={onConfirm}>
              Confirmer
            </button>
            <button className="sm-confirmation-popup-cancel" onClick={onCancel}>
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  };

  const supprimerArticle = async (id) => {
    try {
      await deleteArticle(id, token);
      const data = await getArticles();
      setArticles(data);
      setError(null);
      toast.success("Article supprimé avec succès !");
      // Adjust current page if necessary
      const totalPages = Math.ceil(data.length / articlesPerPage);
      if (currentArticlePage > totalPages && totalPages > 0) {
        setCurrentArticlePage(totalPages);
      }
    } catch (error) {
      console.error("Error deleting article:", error);
      setError(error.response?.data?.message || "Error deleting article.");
      toast.error(error.response?.data?.message || "Erreur lors de la suppression.");
    }
  };

  // Category Management
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const ajouterCategory = async (category) => {
    try {
      if (!category.name) {
        setError("Category name is required.");
        return;
      }
      const response = await fetch(`${BACKEND_URL}/api/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(category),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error creating category.');
      }
      const newCategory = await response.json();
      setCategories([...categories, newCategory.category]);
      setShowCategoryForm(false);
      setError(null);
      toast.success("Catégorie ajoutée avec succès !");
      setCurrentCategoryPage(1); // Reset to first page after adding
    } catch (error) {
      console.error("Error creating category:", error);
      setError(error.message || "Error creating category.");
      toast.error(error.message || "Erreur lors de l'ajout de la catégorie.");
    }
  };

  const modifierCategory = async (category) => {
    try {
      if (!category.name) {
        setError("Category name is required.");
        return;
      }
      const response = await fetch(`${BACKEND_URL}/api/categories/${category._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(category),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error updating category.');
      }
      const updatedCategory = await response.json();
      setCategories(categories.map((c) => (c._id === category._id ? updatedCategory.category : c)));
      setEditingCategory(null);
      setShowCategoryForm(false);
      setError(null);
      toast.success("Catégorie modifiée avec succès !");
    } catch (error) {
      console.error("Failed to update category:", error);
      setError(error.message || "Error updating category.");
      toast.error(error.message || "Erreur lors de la modification de la catégorie.");
    }
  };

  const supprimerCategory = async (id) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/categories/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error deleting category.');
      }
      setCategories(categories.filter((c) => c._id !== id));
      setError(null);
      toast.success("Catégorie supprimée avec succès !");
      // Adjust current page if necessary
      const totalPages = Math.ceil(categories.length / categoriesPerPage);
      if (currentCategoryPage > totalPages && totalPages > 0) {
        setCurrentCategoryPage(totalPages);
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      setError(error.message || "Error deleting category.");
      toast.error(error.message || "Erreur lors de la suppression de la catégorie.");
    }
  };

  const CategoryForm = ({ category, onSubmit }) => {
    const [formData, setFormData] = useState(
      category || {
        name: "",
        description: "",
      }
    );

    const handleCancel = () => {
      setShowCategoryForm(false);
      setEditingCategory(null);
      setError(null);
    };

    return (
      <div className="sm-modal">
        <div className="sm-modal-content">
          <div className="sm-modal-header">
            <h3>{category ? "Modifier la catégorie" : "Ajouter une catégorie"}</h3>
            <button className="sm-close-btn" onClick={handleCancel}>
              <X size={18} />
            </button>
          </div>

          <div className="sm-modal-body">
            {error && <p className="sm-error-message">{error}</p>}

            <form
              className="sm-article-form"
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
            >
              <div className="sm-form-group">
                <label>
                  Nom <span className="sm-required">*</span>
                </label>
                <input
                  placeholder="Nom de la catégorie"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div className="sm-form-group">
                <label>Description</label>
                <input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="sm-action-buttons">
                <button type="submit" className="sm-submit-btn">
                  {category ? "Modifier" : "Ajouter"}
                </button>
                <button type="button" className="sm-cancel-btn" onClick={handleCancel}>
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  };

  // Pagination logic for articles
  const indexOfLastArticle = currentArticlePage * articlesPerPage;
  const indexOfFirstArticle = indexOfLastArticle - articlesPerPage;
  const currentArticles = articles.slice(indexOfFirstArticle, indexOfLastArticle);
  const totalArticlePages = Math.ceil(articles.length / articlesPerPage);

  const paginateArticles = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalArticlePages) {
      setCurrentArticlePage(pageNumber);
    }
  };

  // Pagination logic for categories
  const indexOfLastCategory = currentCategoryPage * categoriesPerPage;
  const indexOfFirstCategory = indexOfLastCategory - categoriesPerPage;
  const currentCategories = categories.slice(indexOfFirstCategory, indexOfLastCategory);
  const totalCategoryPages = Math.ceil(categories.length / categoriesPerPage);

  const paginateCategories = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalCategoryPages) {
      setCurrentCategoryPage(pageNumber);
    }
  };

  return (
    <div className="sm-container">
      <div className="sm-header">
        <h2>
          <Package className="sm-header-icon" /> Gestion du Stock
        </h2>
        <button
          className="sm-add-btn"
          onClick={() => {
            setShowForm(true);
            setEditingArticle(null);
            setError(null);
          }}
        >
          <Plus size={18} /> Ajouter un article
        </button>
      </div>

      {error && !showForm && !showCategoryForm && <p className="sm-error-message">{error}</p>}

      {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

      <table className="sm-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Nom</th>
            <th>Catégorie</th>
            <th>Description</th>
            <th>Quantité</th>
            <th>Prix</th>
            <th>Points</th>
            <th>CO2 (kg)</th>
            <th>Photo</th>
            <th>Plateforme</th>
            <th>Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentArticles.map((article) => (
            <tr key={article._id}>
              <td>{article.type === "code" ? <Tag className="sm-icon-code" /> : <Package className="sm-icon-product" />}</td>
              <td>{article.nom}</td>
              <td>{article.category?.name || "N/A"}</td>
              <td>{article.description}</td>
              <td>{article.quantite}</td>
              <td>{article.prix.toFixed(2)} TND</td>
              <td>{article.points}</td>
              <td>{article.CO2 || 0}</td>
              <td>
                {article.photo && <img src={`${BACKEND_URL}${article.photo}`} alt="Article" className="sm-table-image" />}
              </td>
              <td>{article.plateforme || "-"}</td>
              <td>{article.code || "-"}</td>
              <td>
                <div className="sm-action-buttons">
                  <button
                    className="sm-edit-btn"
                    onClick={() => {
                      setEditingArticle(article);
                      setShowForm(true);
                      setError(null);
                    }}
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    className="sm-delete-btn"
                    onClick={() => {
                      setConfirmConfig({
                        message: "Voulez-vous vraiment supprimer cet article ?",
                        onConfirm: () => {
                          supprimerArticle(article._id);
                          setShowConfirm(false);
                        },
                      });
                      setShowConfirm(true);
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Article Pagination */}
      {articles.length > articlesPerPage && (
        <div className="sm-pagination">
          <button
            className="sm-pagination-btn"
            onClick={() => paginateArticles(1)}
            disabled={currentArticlePage === 1}
          >
            Premier
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginateArticles(currentArticlePage - 1)}
            disabled={currentArticlePage === 1}
          >
            Précédent
          </button>
          {Array.from({ length: totalArticlePages }, (_, index) => (
            <button
              key={index + 1}
              className={`sm-pagination-btn ${currentArticlePage === index + 1 ? "active" : ""}`}
              onClick={() => paginateArticles(index + 1)}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="sm-pagination-btn"
            onClick={() => paginateArticles(currentArticlePage + 1)}
            disabled={currentArticlePage === totalArticlePages}
          >
            Suivant
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginateArticles(totalArticlePages)}
            disabled={currentArticlePage === totalArticlePages}
          >
            Dernier
          </button>
          <span className="sm-pagination-info">
            Page {currentArticlePage} sur {totalArticlePages}
          </span>
        </div>
      )}

      <div className="sm-header" style={{ marginTop: "2rem" }}>
        <h2>
          <Tag className="sm-header-icon" /> Gestion des Catégories
        </h2>
        <button
          className="sm-add-btn"
          onClick={() => {
            setShowCategoryForm(true);
            setEditingCategory(null);
            setError(null);
          }}
        >
          <Plus size={18} /> Ajouter une catégorie
        </button>
      </div>

      {showCategoryForm && (
        <CategoryForm
          category={editingCategory}
          onSubmit={editingCategory ? modifierCategory : ajouterCategory}
        />
      )}

      <table className="sm-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentCategories.map((category) => (
            <tr key={category._id}>
              <td>{category.name}</td>
              <td>{category.description || "-"}</td>
              <td>
                <div className="sm-action-buttons">
                  <button
                    className="sm-edit-btn"
                    onClick={() => {
                      setEditingCategory(category);
                      setShowCategoryForm(true);
                      setError(null);
                    }}
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    className="sm-delete-btn"
                    onClick={() => {
                      setConfirmConfig({
                        message: "Voulez-vous vraiment supprimer cette catégorie ?",
                        onConfirm: () => {
                          supprimerCategory(category._id);
                          setShowConfirm(false);
                        },
                      });
                      setShowConfirm(true);
                    }}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Category Pagination */}
      {categories.length > categoriesPerPage && (
        <div className="sm-pagination">
          <button
            className="sm-pagination-btn"
            onClick={() => paginateCategories(1)}
            disabled={currentCategoryPage === 1}
          >
            Premier
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginateCategories(currentCategoryPage - 1)}
            disabled={currentCategoryPage === 1}
          >
            Précédent
          </button>
          {Array.from({ length: totalCategoryPages }, (_, index) => (
            <button
              key={index + 1}
              className={`sm-pagination-btn ${currentCategoryPage === index + 1 ? "active" : ""}`}
              onClick={() => paginateCategories(index + 1)}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="sm-pagination-btn"
            onClick={() => paginateCategories(currentCategoryPage + 1)}
            disabled={currentCategoryPage === totalCategoryPages}
          >
            Suivant
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginateCategories(totalCategoryPages)}
            disabled={currentCategoryPage === totalCategoryPages}
          >
            Dernier
          </button>
          <span className="sm-pagination-info">
            Page {currentCategoryPage} sur {totalCategoryPages}
          </span>
        </div>
      )}

      <ConfirmationPopup
        isOpen={showConfirm}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setShowConfirm(false)}
      />

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default StockManagement;