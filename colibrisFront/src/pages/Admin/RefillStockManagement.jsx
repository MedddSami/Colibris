/*import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload, X } from "lucide-react";
import "./RefillStockManagement.css";
import { getRefillArticles, createRefillArticle, deleteRefillArticle, updateRefillArticle } from "../../Api/api";

const RefillStockManagement = () => {
    const [articles, setArticles] = useState([]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const token = localStorage.getItem("authToken");
    const BACKEND_URL = "http://localhost:5001";

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                setError(null);
                const data = await getRefillArticles();
                console.log("Fetched articles:", data); // Debug log
                // Ensure stock is defined
                const articlesWithStock = data.map(article => ({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                }));
                setArticles(articlesWithStock);
            } catch (error) {
                setError("Failed to fetch refill articles: " + error.message);
                console.error("Fetch error:", error);
            }
        };
        fetchArticles();
    }, []);

    const [editingArticle, setEditingArticle] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const ajouterArticle = async (article) => {
        try {
            // Validate required fields
            if (!article.nom || article.prix === undefined || article.points === undefined || article.stock === undefined || article.stock < 0 || (!article.photo && !editingArticle)) {
                setError("Name, price, points, stock (non-negative), and photo are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            const newArticle = await createRefillArticle(formData, token);
            console.log("Created article:", newArticle); // Debug log
            setArticles([...articles, { ...newArticle, stock: newArticle.stock || 0 }]);
            setShowForm(false);
            setError(null);
            setSuccess("Refill article created successfully!");
        } catch (error) {
            setError("Error creating refill article: " + error.message);
            setSuccess(null);
            console.error("Create error:", error);
        }
    };

    const modifierArticle = async (article) => {
        try {
            // Validate required fields
            if (!article.nom || article.prix === undefined || article.points === undefined || article.stock === undefined || article.stock < 0) {
                setError("Name, price, points, and stock (non-negative) are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            const updatedArticle = await updateRefillArticle(article._id, formData, token);
            console.log("Updated article:", updatedArticle); // Debug log
            setArticles((prevArticles) =>
                prevArticles.map((a) => (a._id === article._id ? { ...updatedArticle, stock: updatedArticle.stock || 0 } : a))
            );
            setEditingArticle(null);
            setShowForm(false);
            setError(null);
            setSuccess("Refill article updated successfully!");
        } catch (error) {
            setError("Error updating refill article: " + error.message);
            setSuccess(null);
            console.error("Update error:", error);
        }
    };

    const supprimerArticle = async (id) => {
        try {
            await deleteRefillArticle(id, token);
            setArticles((prevArticles) => prevArticles.filter((a) => a._id !== id));
            setError(null);
            setSuccess("Refill article deleted successfully!");
        } catch (error) {
            setError("Error deleting refill article: " + error.message);
            setSuccess(null);
            console.error("Delete error:", error);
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
                photo: null,
                preview: null,
            }
        );

        useEffect(() => {
            if (article) {
                console.log("Editing article:", article); // Debug log
                setFormData({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                    preview: article.photo ? `${BACKEND_URL}${article.photo}` : null,
                });
            }
        }, [article]);

        const handleCancel = () => {
            setShowForm(false);
            setEditingArticle(null);
            setError(null);
        };

        return (
            <div className="modal">
                <div className="modal-content">
                    <form
                        className="article-form"
                        onSubmit={(e) => {
                            e.preventDefault();
                            onSubmit(formData);
                        }}
                    >
                        <h3>{article ? "Modifier l'article" : "Ajouter un article"}</h3>
                        {error && <p className="error-message">{error}</p>}
                        <div className="form-group">
                            <label htmlFor="photo-upload">
                                Photo <span className="required">{editingArticle ? "(optional)" : "*"}</span>
                            </label>
                            <div className="photo-upload-container">
                                <button
                                    type="button"
                                    className="photo-upload-btn"
                                    onClick={() => document.getElementById("photo-upload").click()}
                                >
                                    <Upload size={18} /> Upload Photo
                                </button>
                                <input
                                    id="photo-upload"
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    style={{ display: "none" }}
                                    required={!editingArticle}
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            setFormData({
                                                ...formData,
                                                photo: file,
                                                preview: URL.createObjectURL(file),
                                            });
                                        }
                                    }}
                                />
                                {formData.preview && (
                                    <img src={formData.preview} alt="Preview" className="form-preview-image" />
                                )}
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="nom">
                                Nom <span className="required">*</span>
                            </label>
                            <input
                                id="nom"
                                placeholder="Nom"
                                value={formData.nom}
                                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <input
                                id="description"
                                placeholder="Description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="stock">
                                Stock (L) <span className="required">*</span>
                            </label>
                            <input
                                id="stock"
                                type="number"
                                placeholder="Stock (L)"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                                required
                                min="0"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="prix">
                                Prix (TND) <span className="required">*</span>
                            </label>
                            <input
                                id="prix"
                                type="number"
                                placeholder="Prix (TND)"
                                value={formData.prix}
                                onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
                                required
                                min="0"
                                step="0.01"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="points">
                                Points <span className="required">*</span>
                            </label>
                            <input
                                id="points"
                                type="number"
                                placeholder="Points"
                                value={formData.points}
                                onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                                required
                                min="0"
                            />
                        </div>
                        <div className="action-buttons">
                            <button type="submit" className="submit-btn">
                                {article ? "Modifier" : "Ajouter"}
                            </button>
                            <button type="button" className="close-btn" onClick={handleCancel}>
                                <X size={18} /> Annuler
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    return (
        <div className="stock-container">
            <div className="stock-header">
                <h2>
                    <Package className="header-icon" /> Gestion du Stock - Refill
                </h2>
                <button
                    className="add-btn"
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

            {error && !showForm && <div className="error-message">{error}</div>}
            {success && !showForm && <div className="success-message">{success}</div>}

            {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

            <table className="stock-table">
                <thead>
                    <tr>
                        <th>Nom</th>
                        <th>Description</th>
                        <th>Stock (L)</th>
                        <th>Prix</th>
                        <th>Points</th>
                        <th>Photo</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {articles.map((article) => (
                        <tr key={article._id}>
                            <td>{article.nom}</td>
                            <td>{article.description || "N/A"}</td>
                            <td>{article.stock !== undefined ? article.stock : 0}</td>
                            <td>{article.prix.toFixed(2)} TND</td>
                            <td>{article.points}</td>
                            <td>
                                {article.photo ? (
                                    <img
                                        src={`${BACKEND_URL}${article.photo}`}
                                        alt={article.nom}
                                        className="table-image"
                                    />
                                ) : (
                                    "No image"
                                )}
                            </td>
                            <td>
                                <button
                                    className="edit-btn"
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
                                    className="delete-btn"
                                    onClick={() => supprimerArticle(article._id)}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default RefillStockManagement;*/
import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload, X } from "lucide-react";
import "./RefillStockManagement.css";
import { getRefillArticles, createRefillArticle, deleteRefillArticle, updateRefillArticle } from "../../Api/api";

const RefillStockManagement = () => {
    const [articles, setArticles] = useState([]);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const token = localStorage.getItem("authToken");
    const BACKEND_URL = "http://localhost:5001";

    useEffect(() => {
        const fetchArticles = async () => {
            try {
                setError(null);
                const data = await getRefillArticles();
                console.log("Fetched articles:", data); // Debug log
                // Ensure stock is defined
                const articlesWithStock = data.map(article => ({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                }));
                setArticles(articlesWithStock);
            } catch (error) {
                setError("Failed to fetch refill articles: " + error.message);
                console.error("Fetch error:", error);
            }
        };
        fetchArticles();
    }, []);

    const [editingArticle, setEditingArticle] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const ajouterArticle = async (article) => {
        try {
            // Validate required fields
            if (!article.nom || article.prix === undefined || article.points === undefined || article.stock === undefined || article.stock < 0 || (!article.photo && !editingArticle)) {
                setError("Name, price, points, stock (non-negative), and photo are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            const newArticle = await createRefillArticle(formData, token);
            console.log("Created article:", newArticle); // Debug log
            setArticles([...articles, { ...newArticle, stock: newArticle.stock || 0 }]);
            setShowForm(false);
            setError(null);
            setSuccess("Refill article created successfully!");
        } catch (error) {
            setError("Error creating refill article: " + error.message);
            setSuccess(null);
            console.error("Create error:", error);
        }
    };

    const modifierArticle = async (article) => {
        try {
            // Validate required fields
            if (!article.nom || article.prix === undefined || article.points === undefined || article.stock === undefined || article.stock < 0) {
                setError("Name, price, points, and stock (non-negative) are required.");
                return;
            }

            const formData = new FormData();
            formData.append("nom", article.nom);
            formData.append("description", article.description || "");
            formData.append("stock", article.stock);
            formData.append("prix", article.prix);
            formData.append("points", article.points);
            if (article.photo instanceof File) {
                formData.append("photo", article.photo);
            }

            const updatedArticle = await updateRefillArticle(article._id, formData, token);
            console.log("Updated article:", updatedArticle); // Debug log
            setArticles((prevArticles) =>
                prevArticles.map((a) => (a._id === article._id ? { ...updatedArticle, stock: updatedArticle.stock || 0 } : a))
            );
            setEditingArticle(null);
            setShowForm(false);
            setError(null);
            setSuccess("Refill article updated successfully!");
        } catch (error) {
            setError("Error updating refill article: " + error.message);
            setSuccess(null);
            console.error("Update error:", error);
        }
    };

    const supprimerArticle = async (id) => {
        try {
            await deleteRefillArticle(id, token);
            setArticles((prevArticles) => prevArticles.filter((a) => a._id !== id));
            setError(null);
            setSuccess("Refill article deleted successfully!");
        } catch (error) {
            setError("Error deleting refill article: " + error.message);
            setSuccess(null);
            console.error("Delete error:", error);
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
                photo: null,
                preview: null,
            }
        );

        useEffect(() => {
            if (article) {
                console.log("Editing article:", article); // Debug log
                setFormData({
                    ...article,
                    stock: article.stock !== undefined ? article.stock : 0,
                    preview: article.photo ? `${BACKEND_URL}${article.photo}` : null,
                });
            }
        }, [article]);

        const handleCancel = () => {
            setShowForm(false);
            setEditingArticle(null);
            setError(null);
        };

        return (
            <div className="modal">
                <div className="modal-content-refill-management">
                    <form
                        className="article-form-refill-management-stock"
                        onSubmit={(e) => {
                            e.preventDefault();
                            onSubmit(formData);
                        }}
                    >
                        <h3>{article ? "Modifier l'article" : "Ajouter un article"}</h3>
                        {error && <p className="error-message">{error}</p>}
                        <div className="form-group">
                            <label htmlFor="photo-upload">
                                Photo <span className="required">{editingArticle ? "(optional)" : "*"}</span>
                            </label>
                            <div className="photo-upload-container">
                                <button
                                    type="button"
                                    className="photo-upload-btn"
                                    onClick={() => document.getElementById("photo-upload").click()}
                                >
                                    <Upload size={18} /> Upload Photo
                                </button>
                                <input
                                    id="photo-upload"
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    style={{ display: "none" }}
                                    required={!editingArticle}
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            setFormData({
                                                ...formData,
                                                photo: file,
                                                preview: URL.createObjectURL(file),
                                            });
                                        }
                                    }}
                                />
                                {formData.preview && (
                                    <img src={formData.preview} alt="Preview" className="form-preview-image" />
                                )}
                            </div>
                        </div>
                        <div className="form-group">
                            <label htmlFor="nom">
                                Nom <span className="required">*</span>
                            </label>
                            <input
                                id="nom"
                                placeholder="Nom"
                                value={formData.nom}
                                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="description">Description</label>
                            <input
                                id="description"
                                placeholder="Description"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="stock">
                                Stock (L) <span className="required">*</span>
                            </label>
                            <input
                                id="stock"
                                type="number"
                                placeholder="Stock (L)"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                                required
                                min="0"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="prix">
                                Prix (TND) <span className="required">*</span>
                            </label>
                            <input
                                id="prix"
                                type="number"
                                placeholder="Prix (TND)"
                                value={formData.prix}
                                onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
                                required
                                min="0"
                                step="0.01"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="points">
                                Points <span className="required">*</span>
                            </label>
                            <input
                                id="points"
                                type="number"
                                placeholder="Points"
                                value={formData.points}
                                onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                                required
                                min="0"
                            />
                        </div>
                        <div className="action-buttons">
                            <button type="submit" className="submit-btn">
                                {article ? "Modifier" : "Ajouter"}
                            </button>
                            <button type="button" className="close-btn" onClick={handleCancel}>
                                <X size={18} /> Annuler
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        );
    };

    return (
        <div className="stock-container">
            <div className="stock-header">
                <h2>
                    <Package className="header-icon" /> Gestion du Stock - Refill
                </h2>
                <button
                    className="add-btn"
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

            {error && !showForm && <div className="error-message">{error}</div>}
            {success && !showForm && <div className="success-message">{success}</div>}

            {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

            <table className="stock-table-refill-management">
                <thead>
                    <tr>
                        <th>Nom</th>
                        <th>Description</th>
                        <th>Stock (L)</th>
                        <th>Prix</th>
                        <th>Points</th>
                        <th>Photo</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {articles.map((article) => (
                        <tr key={article._id}>
                            <td>{article.nom}</td>
                            <td>{article.description || "N/A"}</td>
                            <td>{article.stock !== undefined ? article.stock : 0}</td>
                            <td>{article.prix.toFixed(2)} TND</td>
                            <td>{article.points}</td>
                            <td>
                                {article.photo ? (
                                    <img
                                        src={`${BACKEND_URL}${article.photo}`}
                                        alt={article.nom}
                                        className="table-image"
                                    />
                                ) : (
                                    "No image"
                                )}
                            </td>
                            <td>
                                <button
                                    className="edit-btn"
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
                                    className="delete-btn"
                                    onClick={() => supprimerArticle(article._id)}
                                >
                                    <Trash2 size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default RefillStockManagement;