/*import React, { useState, useEffect } from "react";
/*import { Package, Edit, Trash2, Plus, Tag } from "lucide-react";
import "./stockManagement.css";
import { getArticles, createArticle, deleteArticle, updateArticle } from "../../Api/articles";

const StockManagement = () => {
  const [articles, setArticles] = useState([]);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const data = await getArticles();
        setArticles(data);
      } catch (error) {
        console.error("Failed to fetch articles:", error);
      }
    };
    fetchArticles();
  }, []);

  const [editingArticle, setEditingArticle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const ajouterArticle = async (article) => {
    try {
      const formData = new FormData();
      for (const key in article) {
        formData.append(key, article[key]);
      }

      const newArticle = await createArticle(formData, token);
      if (newArticle) {
        const data = await getArticles();
        setArticles(data);
        setShowForm(false);
      }
    } catch (error) {
      console.error("Error creating article:", error);
    }
  };

  const modifierArticle = async (article) => {
    try {
      const formData = new FormData();
      for (const key in article) {
        formData.append(key, article[key]);
      }

      const updatedArticle = await updateArticle(article._id, formData, token);
      setArticles((prevArticles) => prevArticles.map((a) => (a._id === article._id ? updatedArticle : a)));

      setEditingArticle(null);
      setShowForm(false);
    } catch (error) {
      console.error("Failed to update article:", error);
    }
  };

  const supprimerArticle = async (id) => {
    try {
      await deleteArticle(id, token);
      const data = await getArticles();
      setArticles(data);
    } catch (error) {
      console.error("Error deleting article:", error);
    }
  };

  const ArticleForm = ({ article, onSubmit }) => {
    const [formData, setFormData] = useState(
      article || {
        nom: "",
        type: "produit",
        description: "",
        quantite: 0,
        prix: 0,
        points: 0,
        photo: null,
        preview: null,
      }
    );

    useEffect(() => {
      if (article) {
        setFormData(article);
      }
    }, [article]);

    return (
      <form
        className="article-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(formData);
        }}
      >
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
        >
          <option value="produit">Produit</option>
          <option value="code">Code de réduction</option>
        </select>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData({ ...formData, photo: file, preview: URL.createObjectURL(file) });
          }}
        />

        {formData.preview && <img src={formData.preview} alt="Preview" style={{ width: "50px", height: "50px" }} />}

        <input placeholder="Nom" value={formData.nom} onChange={(e) => setFormData({ ...formData, nom: e.target.value })} />
        <input placeholder="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        <input type="number" placeholder="Quantité" value={formData.quantite} onChange={(e) => setFormData({ ...formData, quantite: Number(e.target.value) })} />
        <input type="number" placeholder="Prix (Dt)" value={formData.prix} onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })} />
        <input type="number" placeholder="Points" value={formData.points} onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })} />

        {formData.type === "code" && (
          <>
            <input placeholder="Plateforme" value={formData.plateforme || ""} onChange={(e) => setFormData({ ...formData, plateforme: e.target.value })} />
            <input placeholder="Code" value={formData.code || ""} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
          </>
        )}

        <button type="submit" className="submit-btn">{article ? "Modifier" : "Ajouter"}</button>
      </form>
    );
  };

  return (
    <div className="stock-container">
      <div className="stock-header">
        <h2><Package className="header-icon" /> Gestion du Stock</h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingArticle(null); }}>
          <Plus size={18} /> Ajouter un article
        </button>
      </div>

      {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

      <table className="stock-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Nom</th>
            <th>Description</th>
            <th>Quantité</th>
            <th>Prix</th>
            <th>Points</th>
            <th>Photo</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article._id}>
              <td>{article.type === "code" ? <Tag className="icon-code" /> : <Package className="icon-product" />}</td>
              <td>{article.nom}</td>
              <td>{article.description}</td>
              <td>{article.quantite}</td>
              <td>{article.prix}</td>
              <td>{article.points}</td>
              <td>{article.photo && <img src={`${BACKEND_URL}${article.photo}`} alt="Article" style={{ width: "50px", height: "50px" }} />}</td>
              <td>
                <button className="edit-btn" onClick={() => { setEditingArticle(article); setShowForm(true); }}>
                  <Edit size={18} />
                </button>
                <button className="delete-btn" onClick={() => supprimerArticle(article._id)}>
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

export default StockManagement;*/
/*import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Tag, X } from "lucide-react";
import "./stockManagement.css";
import { getArticles, createArticle, deleteArticle, updateArticle } from "../../Api/articles";

const StockManagement = () => {
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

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
    fetchArticles();
  }, []);

  const [editingArticle, setEditingArticle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const ajouterArticle = async (article) => {
    try {
      // Validate required fields
      if (!article.nom || !article.quantite || !article.prix || (!article.photo && !editingArticle)) {
        setError("Name, quantity, price, and photo are required.");
        return;
      }
      if (article.type === "code" && (!article.plateforme || !article.code)) {
        setError("Plateforme and code are required for code-type articles.");
        return;
      }

      const formData = new FormData();
      for (const key in article) {
        if (key !== "preview" && article[key] !== null && article[key] !== undefined) {
          formData.append(key, article[key]);
        }
      }

      const newArticle = await createArticle(formData, token);
      if (newArticle) {
        const data = await getArticles();
        setArticles(data);
        setShowForm(false);
        setError(null);
      }
    } catch (error) {
      console.error("Error creating article:", error);
      setError(error.response?.data?.message || "Error creating article.");
    }
  };

  const modifierArticle = async (article) => {
    try {
      // Validate required fields
      if (!article.nom || !article.quantite || !article.prix) {
        setError("Name, quantity, and price are required.");
        return;
      }
      if (article.type === "code" && (!article.plateforme || !article.code)) {
        setError("Plateforme and code are required for code-type articles.");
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
    } catch (error) {
      console.error("Failed to update article:", error);
      setError(error.response?.data?.message || "Error updating article.");
    }
  };

  const supprimerArticle = async (id) => {
    try {
      await deleteArticle(id, token);
      const data = await getArticles();
      setArticles(data);
      setError(null);
    } catch (error) {
      console.error("Error deleting article:", error);
      setError(error.response?.data?.message || "Error deleting article.");
    }
  };

  const ArticleForm = ({ article, onSubmit }) => {
    const [formData, setFormData] = useState(
      article || {
        nom: "",
        type: "produit",
        description: "",
        quantite: 0,
        prix: 0,
        points: 0,
        photo: null,
        preview: null,
        plateforme: "",
        code: "",
      }
    );

    useEffect(() => {
      if (article) {
        setFormData({
          ...article,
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
            <label>
              Type <span className="required">*</span>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="produit">Produit</option>
                <option value="code">Code de réduction</option>
              </select>
            </label>
            <label>
              Photo <span className="required">{editingArticle ? "(optional)" : "*"}</span>
              <input
                type="file"
                accept="image/*"
                required={!editingArticle}
                onChange={(e) => {
                  const file = e.target.files[0];
                  setFormData({
                    ...formData,
                    photo: file,
                    preview: file ? URL.createObjectURL(file) : null,
                  });
                }}
              />
            </label>
            {formData.preview && (
              <img src={formData.preview} alt="Preview" className="preview-image" />
            )}
            <label>
              Nom <span className="required">*</span>
              <input
                placeholder="Nom"
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                required
              />
            </label>
            <label>
              Description
              <input
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </label>
            <label>
              Quantité <span className="required">*</span>
              <input
                type="number"
                placeholder="Quantité"
                value={formData.quantite}
                onChange={(e) => setFormData({ ...formData, quantite: Number(e.target.value) })}
                required
                min="0"
              />
            </label>
            <label>
              Prix (TND) <span className="required">*</span>
              <input
                type="number"
                placeholder="Prix (TND)"
                value={formData.prix}
                onChange={(e) => setFormData({ ...formData, prix: Number(e.target.value) })}
                required
                min="0"
                step="0.01"
              />
            </label>
            <label>
              Points
              <input
                type="number"
                placeholder="Points"
                value={formData.points}
                onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                min="0"
              />
            </label>
            {formData.type === "code" && (
              <>
                <label>
                  Plateforme <span className="required">*</span>
                  <input
                    placeholder="Plateforme"
                    value={formData.plateforme || ""}
                    onChange={(e) => setFormData({ ...formData, plateforme: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Code <span className="required">*</span>
                  <input
                    placeholder="Code"
                    value={formData.code || ""}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    required
                  />
                </label>
              </>
            )}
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
          <Package className="header-icon" /> Gestion du Stock
        </h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingArticle(null); setError(null); }}>
          <Plus size={18} /> Ajouter un article
        </button>
      </div>

      {error && !showForm && <p className="error-message">{error}</p>}

      {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

      <table className="stock-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Nom</th>
            <th>Description</th>
            <th>Quantité</th>
            <th>Prix</th>
            <th>Points</th>
            <th>Photo</th>
            <th>Plateforme</th>
            <th>Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article._id}>
              <td>{article.type === "code" ? <Tag className="icon-code" /> : <Package className="icon-product" />}</td>
              <td>{article.nom}</td>
              <td>{article.description}</td>
              <td>{article.quantite}</td>
              <td>{article.prix.toFixed(2)} TND</td>
              <td>{article.points}</td>
              <td>
                {article.photo && (
                  <img src={`${BACKEND_URL}${article.photo}`} alt="Article" className="table-image" />
                )}
              </td>
              <td>{article.plateforme || "-"}</td>
              <td>{article.code || "-"}</td>
              <td>
                <button
                  className="edit-btn"
                  onClick={() => { setEditingArticle(article); setShowForm(true); setError(null); }}
                >
                  <Edit size={18} />
                </button>
                <button className="delete-btn" onClick={() => supprimerArticle(article._id)}>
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

export default StockManagement;*/
import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Tag, X, Upload } from "lucide-react";
import "./stockManagement.css";
import { getArticles, createArticle, deleteArticle, updateArticle } from "../../Api/articles";

const StockManagement = () => {
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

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
    fetchArticles();
  }, []);

  const [editingArticle, setEditingArticle] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const ajouterArticle = async (article) => {
    try {
      // Validate required fields
      if (!article.nom || !article.quantite || !article.prix || (!article.photo && !editingArticle)) {
        setError("Name, quantity, price, and photo are required.");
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

      const newArticle = await createArticle(formData, token);
      if (newArticle) {
        const data = await getArticles();
        setArticles(data);
        setShowForm(false);
        setError(null);
      }
    } catch (error) {
      console.error("Error creating article:", error);
      setError(error.response?.data?.message || "Error creating article.");
    }
  };

  const modifierArticle = async (article) => {
    try {
      // Validate required fields
      if (!article.nom || !article.quantite || !article.prix) {
        setError("Name, quantity, and price are required.");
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
    } catch (error) {
      console.error("Failed to update article:", error);
      setError(error.response?.data?.message || "Error updating article.");
    }
  };

  const supprimerArticle = async (id) => {
    try {
      await deleteArticle(id, token);
      const data = await getArticles();
      setArticles(data);
      setError(null);
    } catch (error) {
      console.error("Error deleting article:", error);
      setError(error.response?.data?.message || "Error deleting article.");
    }
  };

  const ArticleForm = ({ article, onSubmit }) => {
    const [formData, setFormData] = useState(
      article || {
        nom: "",
        type: "produit",
        description: "",
        quantite: 0,
        prix: 0,
        points: 0,
        photo: null,
        preview: null,
        plateforme: "",
        code: "",
      }
    );

    useEffect(() => {
      if (article) {
        setFormData({
          ...article,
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
      <div className="modal-stock-management">
        <div className="modal-content-stock">
          <div className="modal-header">
            <h3>{article ? "Modifier l'article" : "Ajouter un article"}</h3>
            <button className="close-btn" onClick={handleCancel}>
              <X size={18} />
            </button>
          </div>

          <div className="modal-body-stock-management">
            {error && <p className="error-message">{error}</p>}

            <form
              className="article-form-stock-management"
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
            >
              <div className="form-group">
                <label>
                  Type <span className="required">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="produit">Produit</option>
                  <option value="code">Code de réduction</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  Photo {!editingArticle && <span className="required">*</span>}
                </label>
                <div className="image-upload-container">
                  <label className="image-upload-label">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="image-upload-input"
                      required={!editingArticle && !formData.preview}
                    />
                    <div className="image-upload-content">
                      {formData.preview ? (
                        <img src={formData.preview} alt="Preview" className="preview-image" />
                      ) : (
                        <div className="upload-placeholder">
                          <Upload size={24} />
                          <span>Cliquez pour télécharger</span>
                        </div>
                      )}
                    </div>
                  </label>
                  {formData.preview && (
                    <button
                      type="button"
                      className="remove-image-btn"
                      onClick={() => setFormData({ ...formData, photo: null, preview: null })}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>
                  Nom <span className="required">*</span>
                </label>
                <input
                  placeholder="Nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    Quantité <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Quantité"
                    value={formData.quantite}
                    onChange={(e) => setFormData({ ...formData, quantite: Number(e.target.value) })}
                    required
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>
                    Prix (TND) <span className="required">*</span>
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

                <div className="form-group">
                  <label>Points</label>
                  <input
                    type="number"
                    placeholder="Points"
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                    min="0"
                  />
                </div>
              </div>

              {formData.type === "code" && (
                <div className="form-row">
                  <div className="form-group">
                    <label>
                      Plateforme <span className="required">*</span>
                    </label>
                    <input
                      placeholder="Plateforme"
                      value={formData.plateforme || ""}
                      onChange={(e) => setFormData({ ...formData, plateforme: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      Code <span className="required">*</span>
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

              <div className="action-buttons">
                <button type="submit" className="submit-btn">
                  {article ? "Modifier" : "Ajouter"}
                </button>
                <button type="button" className="cancel-btn" onClick={handleCancel}>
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
    <div className="stock-container">
      <div className="stock-header">
        <h2>
          <Package className="header-icon" /> Gestion du Stock
        </h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingArticle(null); setError(null); }}>
          <Plus size={18} /> Ajouter un article
        </button>
      </div>

      {error && !showForm && <p className="error-message">{error}</p>}

      {showForm && <ArticleForm article={editingArticle} onSubmit={editingArticle ? modifierArticle : ajouterArticle} />}

      <table className="stock-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Nom</th>
            <th>Description</th>
            <th>Quantité</th>
            <th>Prix</th>
            <th>Points</th>
            <th>Photo</th>
            <th>Plateforme</th>
            <th>Code</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((article) => (
            <tr key={article._id}>
              <td>{article.type === "code" ? <Tag className="icon-code" /> : <Package className="icon-product" />}</td>
              <td>{article.nom}</td>
              <td>{article.description}</td>
              <td>{article.quantite}</td>
              <td>{article.prix.toFixed(2)} TND</td>
              <td>{article.points}</td>
              <td>
                {article.photo && (
                  <img src={`${BACKEND_URL}${article.photo}`} alt="Article" className="table-image" />
                )}
              </td>
              <td>{article.plateforme || "-"}</td>
              <td>{article.code || "-"}</td>
              <td>
                <button
                  className="edit-btn"
                  onClick={() => { setEditingArticle(article); setShowForm(true); setError(null); }}
                >
                  <Edit size={18} />
                </button>
                <button className="delete-btn" onClick={() => supprimerArticle(article._id)}>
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

export default StockManagement;