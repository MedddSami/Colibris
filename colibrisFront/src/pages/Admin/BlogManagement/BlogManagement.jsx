import React, { useState, useEffect } from "react";
import { FileText, Edit, Trash2, Plus, Image, X, Calendar, Eye } from "lucide-react";
import "./BlogManagement.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_URL = "http://localhost:5001/blogs";

const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    toast.error("Please log in as admin!");
    return {
      ok: false,
      status: 403,
      json: async () => ({ message: "Forbidden" }),
    };
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  } else if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="bm-confirmation-popup">
      <div className="bm-confirmation-popup-content">
        <p className="bm-confirmation-popup-message">{message}</p>
        <div className="bm-confirmation-popup-actions">
          <button className="bm-confirmation-popup-confirm" onClick={onConfirm}>
            Confirmer
          </button>
          <button className="bm-confirmation-popup-cancel" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
};

const PostForm = ({ post, onSubmit, onClose }) => {
  const [formData, setFormData] = useState(
    post
      ? {
        titre: post.title || "",
        contenu: post.cont || "",
        imageFile: null,
        preview: post.image ? `http://localhost:5001/${post.image}` : null,
        id: post._id || "",
      }
      : {
        titre: "",
        contenu: "",
        imageFile: null,
        preview: null,
        id: "",
      }
  );

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        imageFile: file,
        preview: URL.createObjectURL(file),
      });
    }
  };

  const handleRemoveImage = () => {
    setFormData({
      ...formData,
      imageFile: null,
      preview: null,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bm-modal">
      <div className="bm-modal-content">
        <div className="bm-modal-header">
          <h3>{post ? "Modifier le post" : "Créer un nouveau post"}</h3>
          <button className="bm-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="bm-modal-body">
          <form className="bm-article-form" onSubmit={handleSubmit}>
            <div className="bm-form-group">
              <label>
                Titre <span className="bm-required">*</span>
              </label>
              <input
                placeholder="Entrez le titre..."
                value={formData.titre}
                onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                className="bm-input-field"
                required
              />
            </div>
            <div className="bm-form-group">
              <label>
                Contenu <span className="bm-required">*</span>
              </label>
              <textarea
                placeholder="Écrivez votre contenu..."
                value={formData.contenu}
                onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
                className="bm-text-area"
                rows={10}
                required
              />
            </div>
            <div className="bm-form-group">
              <label>
                Image {post ? "" : <span className="bm-required">*</span>}
              </label>
              <div className="bm-image-upload-container">
                <label className="bm-image-upload-label">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="bm-image-upload-input"
                    required={!post && !formData.preview}
                  />
                  <div className="bm-image-upload-content">
                    {formData.preview ? (
                      <img src={formData.preview} alt="Preview" className="bm-preview-image" />
                    ) : (
                      <div className="bm-upload-placeholder">
                        <Image size={24} />
                        <span>Cliquez pour télécharger</span>
                      </div>
                    )}
                  </div>
                </label>
                {formData.preview && (
                  <button
                    type="button"
                    className="bm-remove-image-btn"
                    onClick={handleRemoveImage}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            <div className="bm-action-buttons">
              <button type="button" className="bm-cancel-btn" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="bm-submit-btn">
                {post ? "Mettre à jour" : "Publier"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const BlogManagement = () => {
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetchWithAuth(API_URL);
        if (res.ok) {
          const data = await res.json();
          console.log("Fetched posts:", data);
          setPosts(data);
        } else {
          toast.error("Failed to fetch posts");
        }
      } catch (err) {
        toast.error("Error fetching posts: " + err.message);
      }
    };
    fetchPosts();
  }, []);

  const handleAddPost = async (post) => {
    const formData = new FormData();
    formData.append("title", post.titre);
    formData.append("cont", post.contenu);
    if (post.imageFile) formData.append("image", post.imageFile);

    try {
      const res = await fetchWithAuth(API_URL, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        const newPost = await res.json();
        setPosts([newPost.blog, ...posts]);
        setShowNewPostModal(false);
        toast.success("Post créé avec succès !");
      } else {
        const errorData = await res.json();
        toast.error("Error creating post: " + errorData.message);
      }
    } catch (err) {
      toast.error("Error creating post: " + err.message);
    }
  };

  const handleUpdatePost = async (post) => {
    if (!editingPost || !editingPost._id) {
      toast.error("Erreur: ID du post manquant ou invalide");
      return;
    }

    const formData = new FormData();
    formData.append("title", post.titre);
    formData.append("cont", post.contenu);
    if (post.imageFile) formData.append("image", post.imageFile);

    // Log FormData contents
    console.log("FormData contents:");
    for (const [key, value] of formData.entries()) {
      console.log(`${key}: ${value}`);
    }

    try {
      console.log("Updating post with ID:", editingPost._id);
      const res = await fetchWithAuth(`${API_URL}/${editingPost._id}`, {
        method: "PUT",
        body: formData,
      });
      console.log("PUT response status:", res.status);
      if (res.ok) {
        const updatedPost = await res.json();
        console.log("Updated post:", updatedPost);
        setPosts(posts.map((p) => (p._id === editingPost._id ? updatedPost : p)));
        setEditingPost(null);
        toast.success("Post mis à jour avec succès !");
        // Refresh posts to ensure UI consistency
        const refreshRes = await fetchWithAuth(API_URL);
        if (refreshRes.ok) {
          setPosts(await refreshRes.json());
        }
      } else {
        const errorData = await res.json();
        console.log("PUT error response:", errorData);
        toast.error("Error updating post: " + errorData.message);
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Error updating post: " + err.message);
    }
  };

  const handleDeletePost = async (id) => {
    try {
      const res = await fetchWithAuth(`${API_URL}/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPosts(posts.filter((p) => p._id !== id));
        toast.success("Post supprimé avec succès !");
      } else {
        const errorData = await res.json();
        toast.error("Error deleting post: " + errorData.message);
      }
    } catch (err) {
      toast.error("Error deleting post: " + err.message);
    }
    setShowDeleteConfirm(null);
  };

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bm-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
      <div className="bm-header">
        <div className="bm-header-title">
          <FileText className="bm-header-icon" />
          <h2>Gestion du Blog</h2>
        </div>
        <div className="bm-header-actions">
          <div className="bm-search-container">
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bm-search-input"
            />
          </div>
          <button className="bm-add-btn" onClick={() => setShowNewPostModal(true)}>
            <div className="bm-add-btn-content">
              <Plus size={18} />
              <span>Nouveau Post</span>
            </div>
          </button>
        </div>
      </div>
      <div className="bm-posts-grid">
        {filteredPosts.map((post) => (
          <div className="bm-post-card" key={post._id}>
            <div className="bm-post-image-container">
              <img
                src={`http://localhost:5001/${post.image}`}
                alt={post.title}
                className="bm-post-image"
              />
            </div>
            <div className="bm-post-content">
              <h3>{post.title}</h3>
              <p className="bm-post-excerpt">{post.cont.substring(0, 100)}...</p>
              <div className="bm-post-metadata">
                <span className="bm-post-date">
                  <Calendar size={14} />
                  {new Date(post.datePublication).toLocaleDateString("fr-FR")}
                </span>
                <span className="bm-post-views">
                  <Eye size={14} /> {Math.floor(Math.random() * 1000)} vues
                </span>
              </div>
              <div className="bm-post-actions">
                <button
                  className="bm-edit-btn"
                  onClick={() => {
                    console.log("Editing post:", post);
                    setEditingPost(post);
                  }}
                >
                  <Edit size={16} /> Modifier
                </button>
                <button
                  className="bm-delete-btn"
                  onClick={() => setShowDeleteConfirm(post._id)}
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showNewPostModal && (
        <PostForm
          onSubmit={handleAddPost}
          onClose={() => setShowNewPostModal(false)}
        />
      )}

      {editingPost && (
        <PostForm
          post={editingPost}
          onSubmit={handleUpdatePost}
          onClose={() => setEditingPost(null)}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmationPopup
          isOpen={true}
          message="Êtes-vous sûr de vouloir supprimer ce post ?"
          onConfirm={() => handleDeletePost(showDeleteConfirm)}
          onCancel={() => setShowDeleteConfirm(null)}
        />
      )}
    </div>
  );
};

export default BlogManagement;