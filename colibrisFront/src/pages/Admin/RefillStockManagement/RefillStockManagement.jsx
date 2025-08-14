import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload, X, Tag } from "lucide-react";
import "../stockManagement/stockManagement.css";
import { getRefillArticles, createRefillArticle, deleteRefillArticle, updateRefillArticle } from "../../../Api/api";
import { getCategories } from "../../../Api/categories";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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

const RefillStockManagement = () => {
    const [articles, setArticles] = useState([]);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [editingArticle, setEditingArticle] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showCategoryForm, setShowCategoryForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const token = localStorage.getItem("authToken");
    const BACKEND_URL = "http://localhost:5001";

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [articlesData, categoriesData] = await Promise.all([
                    getRefillArticles(),
                    getCategories()
                ]);

                const articlesWithDefaults = articlesData.map(article => ({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                    CO2_refill: article.CO2_refill !== undefined ? article.CO2_refill : 0,
                }));
                setArticles(articlesWithDefaults);
                setCategories(categoriesData);
            } catch (error) {
                setError("Failed to fetch data: " + error.message);
                console.error("Fetch error:", error);
            }
        };
        fetchData();
    }, []);

    const ajouterArticle = async (article) => {
        try {
            if (!article.nom || article.prix === undefined || article.points === undefined ||
                article.stock === undefined || article.CO2_refill === undefined ||
                article.stock < 0 || (!article.photo && !editingArticle) || !article.category) {
                setError("Name, price, points, stock (non-negative), CO2 refill, category, and photo are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            formData.append("CO2_refill", article.CO2_refill);
            formData.append("category", article.category); // Make sure category._id is passed if article.category is an object
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            // Debug log
            console.log("Category being sent:", article.category);

            console.log("FormData entries:");
            for (let pair of formData.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }

            const newArticle = await createRefillArticle(formData, token);
            console.log("Created article:", newArticle);
            setArticles([...articles, { ...newArticle, stock: newArticle.stock || 0, CO2_refill: newArticle.CO2_refill || 0 }]);
            setShowForm(false);
            setError(null);
            toast.success("Article ajouté avec succès !");
        } catch (error) {
            setError("Error creating refill article: " + error.message);
            setSuccess(null);
            toast.error("Erreur lors de l'ajout.");
            console.error("Create error:", error);
        }
    };

    const modifierArticle = async (article) => {
        try {
            if (!article.nom || article.prix === undefined || article.points === undefined ||
                article.stock === undefined || article.CO2_refill === undefined ||
                article.stock < 0 || !article.category) {
                setError("Name, price, points, stock (non-negative), CO2 refill, and category are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            formData.append("CO2_refill", article.CO2_refill);
            formData.append("category", article.category); // Make sure category._id is passed if article.category is an object
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            // Debug log
            console.log("Category being sent:", article.category);

            console.log("FormData entries:");
            for (let pair of formData.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }

            const updatedArticle = await updateRefillArticle(article._id, formData, token);
            console.log("Updated article:", updatedArticle);
            setArticles((prevArticles) =>
                prevArticles.map((a) => (a._id === article._id ? { ...updatedArticle, stock: updatedArticle.stock || 0, CO2_refill: updatedArticle.CO2_refill || 0 } : a))
            );
            setEditingArticle(null);
            setShowForm(false);
            setError(null);
            toast.success("Article modifié avec succès !");
        } catch (error) {
            setError("Error updating refill article: " + error.message);
            setSuccess(null);
            toast.error("Erreur lors de la modification.");
            console.error("Update error:", error);
        }
    };

    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmConfig, setConfirmConfig] = useState({
        message: "",
        onConfirm: () => { },
    });
    const [articleToDelete, setArticleToDelete] = useState(null);

    const handleDeleteArticle = (article) => {
        setArticleToDelete(article);
        setConfirmConfig({
            message: "Voulez-vous vraiment supprimer cet article ?",
            onConfirm: () => confirmDelete(article._id),
        });
        setShowConfirm(true);
    };

    const confirmDelete = async (id) => {
        try {
            await deleteRefillArticle(id, token);
            setArticles((prevArticles) => prevArticles.filter((a) => a._id !== id));
            setError(null);
            toast.success("Article supprimé avec succès !");
        } catch (error) {
            setError("Error deleting refill article: " + error.message);
            setSuccess(null);
            toast.error("Erreur lors de la suppression.");
            console.error("Delete error:", error);
        } finally {
            setShowConfirm(false);
            setArticleToDelete(null);
        }
    };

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
        } catch (error) {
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
        } catch (error) {
            setError(error.message || "Error deleting category.");
            toast.error(error.message || "Erreur lors de la suppression de la catégorie.");
        }
    };

    const ArticleForm = ({ article, onSubmit }) => {
        const [formData, setFormData] = useState(
            article || {
                nom: "",
                description: "",
                stock: 0,
                prix: 0,
                points: 0,
                CO2_refill: 0,
                photo: null,
                preview: null,
            }
        );

        useEffect(() => {
            if (article) {
                console.log("Editing article:", article);
                setFormData({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                    CO2_refill: article.CO2_refill !== undefined ? article.CO2_refill : 0,
                    preview: article.photo ? `${BACKEND_URL}${article.photo}` : null,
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
                                    Catégorie <span className="sm-required">*</span>
                                </label>
                                <select
                                    value={formData.category || ""}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    required
                                    className="sm-category-select"
                                >
                                    <option value="" disabled>
                                        Sélectionnez une catégorie
                                    </option>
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
                                                <img src={formData.preview} alt="Preview" className="sm-preview-image" />
                                            ) : (
                                                <div className="sm-upload-placeholder">
                                                    <Upload size={24} />
                                                    <span>Cliquez pour télécharger</span>
                                                </div>
                                            )}
                                        </div>
                                    </label>
                                    {formData.preview && (
                                        <button
                                            type="button"
                                            className="sm-remove-image-btn"
                                            onClick={() => setFormData({ ...formData, photo: null, preview: null })}
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="sm-form-group">
                                <label>
                                    Nom <span className="sm-required">*</span>
                                </label>
                                <input
                                    placeholder="Nom"
                                    value={formData.nom}
                                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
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
                            <div className="sm-form-row">
                                <div className="sm-form-group">
                                    <label>
                                        Stock (L) <span className="sm-required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Stock (L)"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                                        required
                                        min="0"
                                    />
                                </div>
                                <div className="sm-form-group">
                                    <label>
                                        Prix (TND) <span className="sm-required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Prix (TND)"
                                        value={formData.prix}
                                        onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
                                        required
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>
                            <div className="sm-form-row">
                                <div className="sm-form-group">
                                    <label>
                                        Points <span className="sm-required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="Points"
                                        value={formData.points}
                                        onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                                        required
                                        min="0"
                                    />
                                </div>
                                <div className="sm-form-group">
                                    <label>
                                        CO2 Refill (kg) <span className="sm-required">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        placeholder="CO2 Refill (kg)"
                                        value={formData.CO2_refill}
                                        onChange={(e) => setFormData({ ...formData, CO2_refill: Number(e.target.value) })}
                                        required
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                            </div>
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

    return (
        <div className="sm-container">
            <div className="sm-header">
                <h2>
                    <Package className="sm-header-icon" /> Gestion du Stock - Refill
                </h2>
                <button
                    className="sm-add-btn"
                    onClick={() => {
                        setShowForm(true);
                        setEditingArticle(null);
                        setSuccess(null);
                        setError(null);
                    }}
                >
                    <Plus size={18} /> Ajouter un article
                </button>
            </div>

            {error && !showForm && <div className="sm-error-message">{error}</div>}
            {success && !showForm && <div className="sm-error-message">{success}</div>}

            {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}
            {showCategoryForm && <CategoryForm category={editingCategory} onSubmit={editingCategory ? modifierCategory : ajouterCategory} />}

            <table className="sm-table">
                <thead>
                    <tr>
                        <th>Nom</th>
                        <th>Description</th>
                        <th>Catégorie</th>
                        <th>Stock (L)</th>
                        <th>Prix</th>
                        <th>Points</th>
                        <th>CO2 Refill (kg)</th>
                        <th>Photo</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {articles.map((article) => (
                        <tr key={article._id}>
                            <td>{article.nom}</td>
                            <td>{article.description || "N/A"}</td>
                            <td>{article.category?.name || "N/A"}</td>
                            <td>{article.stock !== undefined ? article.stock : 0}</td>
                            <td>{article.prix.toFixed(2)} TND</td>
                            <td>{article.points}</td>
                            <td>{article.CO2_refill !== undefined ? article.CO2_refill.toFixed(2) : "0.00"}</td>
                            <td>
                                {article.photo ? (
                                    <img
                                        src={`${BACKEND_URL}${article.photo}`}
                                        alt={article.nom}
                                        className="sm-table-image"
                                    />
                                ) : (
                                    "No image"
                                )}
                            </td>
                            <td>
                                <div className="sm-action-buttons">
                                    <button
                                        className="sm-edit-btn"
                                        onClick={() => {
                                            setEditingArticle(article);
                                            setShowForm(true);
                                            setSuccess(null);
                                            setError(null);
                                        }}
                                    >
                                        <Edit size={18} />
                                    </button>
                                    <button
                                        className="sm-delete-btn"
                                        onClick={() => handleDeleteArticle(article)}
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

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
                    {categories.map((category) => (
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

export default RefillStockManagement;