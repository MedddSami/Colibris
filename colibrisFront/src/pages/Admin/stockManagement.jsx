import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Tag } from "lucide-react";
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

export default StockManagement;
