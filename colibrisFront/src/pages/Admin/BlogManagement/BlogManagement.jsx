/*import React, { useState, useEffect } from "react";
import {
  FileText,
  Edit,
  Trash2,
  Plus,
  Image,
  X,
  Calendar,
  Eye,
} from "lucide-react";
import "./BlogManagement.css";
import axios from "axios";

const API_URL = "http://localhost:5001/blogs";
const token = localStorage.getItem("authToken");
console.log(token);
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    console.error("❌ No authToken found!");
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

  // If body is FormData, remove Content-Type (let the browser set it)
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

const PostForm = ({ post, onSubmit, onClose }) => {
  const [formData, setFormData] = useState(
    post || {
      titre: "",
      contenu: "",
      imageFile: null,
    }
  );

  const handleImageChange = (e) => {
    setFormData({
      ...formData,
      imageFile: e.target.files[0],
    });
  };

  return (
    <form
      className="post-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(formData);
      }}
    >
      <div className="form-group">
        <label>Titre du post</label>
        <input
          placeholder="Entrez le titre..."
          value={formData.titre}
          onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Contenu</label>
        <textarea
          placeholder="Écrivez votre contenu..."
          value={formData.contenu}
          onChange={(e) =>
            setFormData({ ...formData, contenu: e.target.value })
          }
          className="text-area"
          rows={10}
        />
      </div>

      <div className="form-group">
        <label>Image</label>
        <div className="image-upload">
          <label className="upload-button">
            <Image size={18} />
            <span>Choisir une image</span>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>
        </div>
      </div>

      <div className="form-buttons">
        <button type="button" className="cancel-btn" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" className="submit-btn">
          {post ? "Mettre à jour" : "Publier"}
        </button>
      </div>
    </form>
  );
};

const BlogManagement = () => {
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then(setPosts)
      .catch((err) => console.error("Error fetching posts:", err));
  }, []);

  const handleAddPost = async (post) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("❌ No authToken found!");
      return;
    }

    const formData = new FormData();
    formData.append("title", post.titre);
    formData.append("cont", post.contenu);
    if (post.imageFile) formData.append("image", post.imageFile);
    console.log(formData);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
          // **Do NOT manually set Content-Type for FormData** (let the browser handle it)
        },
      });

      console.log(" Response Status:", res.status); // Debugging response status

      if (res.ok) {
        const newPost = await res.json();
        setPosts([newPost.blog, ...posts]);
        setShowNewPostModal(false);
      } else {
        const errorData = await res.json();
        console.error(" Error from backend:", errorData);
      }
    } catch (err) {
      console.error(" Error adding post:", err);
    }
  };

  const handleUpdatePost = async (post) => {
    try {
      const res = await fetchWithAuth(`${API_URL}/${post.id}`, {
        method: "PUT",
        body: JSON.stringify({ title: post.titre, cont: post.contenu }),
      });
      if (res.ok) {
        const updatedPost = await res.json();
        setPosts(posts.map((p) => (p.id === post.id ? updatedPost : p)));
        setEditingPost(null);
      }
    } catch (err) {
      console.error("Error updating post:", err);
    }
  };

  const handleDeletePost = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce post ?")) {
      try {
        const res = await fetchWithAuth(`${API_URL}/${id}`, {
          method: "DELETE",
        });
        if (res.ok) setPosts(posts.filter((p) => p.id !== id));
      } catch (err) {
        console.error("Error deleting post:", err);
      }
    }
  };

  return (
    <div className="blog-management">
      <div className="dashboard-header">
        <div className="header-title">
          <FileText className="header-icon" />
          <h2>Gestion du Blog</h2>
        </div>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="add-btn" onClick={() => setShowNewPostModal(true)}>
            <Plus size={18} />
            <span>Nouveau Post</span>
          </button>
        </div>
      </div>
      <div className="posts-grid">
        {posts.map((post) => (
          <div className="post-card" key={post.id}>
            <div className="post-image-container">
              <img
                src={`http://localhost:5001/${post.image}`}
                alt={post.title}
                className="post-image"
              />
            </div>
            <div className="post-content">
              <h3>{post.title}</h3>
              <p className="post-excerpt">{post.cont.substring(0, 100)}...</p>
              <div className="post-metadata">
                <span className="post-date">
                  <Calendar size={14} />
                  {new Date(post.datePublication).toLocaleDateString()}
                </span>
                <span className="post-views">
                  <Eye size={14} /> {Math.floor(Math.random() * 1000)} vues
                </span>
              </div>
              <div className="post-actions">
                <button
                  className="edit-btn"
                  onClick={() => setEditingPost(post)}
                >
                  <Edit size={16} /> Modifier
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDeletePost(post.id)}
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showNewPostModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Créer un nouveau post</h3>
              <button
                className="close-modal-btn"
                onClick={() => setShowNewPostModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <PostForm
              onSubmit={handleAddPost}
              onClose={() => setShowNewPostModal(false)}
            />
          </div>
        </div>
      )}

      {editingPost && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Modifier le post</h3>
              <button
                className="close-modal-btn"
                onClick={() => setEditingPost(null)}
              >
                <X size={18} />
              </button>
            </div>
            <PostForm
              post={editingPost}
              onSubmit={handleUpdatePost}
              onClose={() => setEditingPost(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManagement;*/
import React, { useState, useEffect } from "react";
import {
  FileText,
  Edit,
  Trash2,
  Plus,
  Image,
  X,
  Calendar,
  Eye,
} from "lucide-react";
import "./BlogManagement.css";
import axios from "axios";

const API_URL = "http://localhost:5001/blogs";
const token = localStorage.getItem("authToken");
console.log(token);
const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem("authToken");
  if (!token) {
    console.error("❌ No authToken found!");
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

  // If body is FormData, remove Content-Type (let the browser set it)
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  return fetch(url, {
    ...options,
    headers,
  });
};

const PostForm = ({ post, onSubmit, onClose }) => {
  const [formData, setFormData] = useState(
    post || {
      titre: "",
      contenu: "",
      imageFile: null,
    }
  );

  const handleImageChange = (e) => {
    setFormData({
      ...formData,
      imageFile: e.target.files[0],
    });
  };

  return (
    <form
      className="post-form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(formData);
      }}
    >
      <div className="form-group">
        <label>Titre du post</label>
        <input
          placeholder="Entrez le titre..."
          value={formData.titre}
          onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="form-group">
        <label>Contenu</label>
        <textarea
          placeholder="Écrivez votre contenu..."
          value={formData.contenu}
          onChange={(e) =>
            setFormData({ ...formData, contenu: e.target.value })
          }
          className="text-area"
          rows={10}
        />
      </div>

      <div className="form-group">
        <label>Image</label>
        <div className="image-upload">
          <label className="upload-button">
            <Image size={18} />
            <span>Choisir une image</span>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </label>
        </div>
      </div>

      <div className="form-buttons">
        <button type="button" className="cancel-btn" onClick={onClose}>
          Annuler
        </button>
        <button type="submit" className="submit-btn">
          {post ? "Mettre à jour" : "Publier"}
        </button>
      </div>
    </form>
  );
};

const BlogManagement = () => {
  const [posts, setPosts] = useState([]);
  const [editingPost, setEditingPost] = useState(null);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then(setPosts)
      .catch((err) => console.error("Error fetching posts:", err));
  }, []);

  const handleAddPost = async (post) => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      console.error("❌ No authToken found!");
      return;
    }

    const formData = new FormData();
    formData.append("title", post.titre);
    formData.append("cont", post.contenu);
    if (post.imageFile) formData.append("image", post.imageFile);
    console.log(formData);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
          // **Do NOT manually set Content-Type for FormData** (let the browser handle it)
        },
      });

      console.log(" Response Status:", res.status); // Debugging response status

      if (res.ok) {
        const newPost = await res.json();
        setPosts([newPost.blog, ...posts]);
        setShowNewPostModal(false);
      } else {
        const errorData = await res.json();
        console.error(" Error from backend:", errorData);
      }
    } catch (err) {
      console.error(" Error adding post:", err);
    }
  };

  const handleUpdatePost = async (post) => {
    try {
      const res = await fetchWithAuth(`${API_URL}/${post.id}`, {
        method: "PUT",
        body: JSON.stringify({ title: post.titre, cont: post.contenu }),
      });
      if (res.ok) {
        const updatedPost = await res.json();
        setPosts(posts.map((p) => (p.id === post.id ? updatedPost : p)));
        setEditingPost(null);
      }
    } catch (err) {
      console.error("Error updating post:", err);
    }
  };

  const handleDeletePost = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce post ?")) {
      try {
        const res = await fetchWithAuth(`${API_URL}/${id}`, {
          method: "DELETE",
        });
        if (res.ok) setPosts(posts.filter((p) => p.id !== id));
      } catch (err) {
        console.error("Error deleting post:", err);
      }
    }
  };

  return (
    <div className="blog-management">
      <div className="dashboard-header">
        <div className="header-title">
          <FileText className="header-icon" />
          <h2>Gestion du Blog</h2>
        </div>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Rechercher..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <button className="add-btn" onClick={() => setShowNewPostModal(true)}>
            <Plus size={18} />
            <span>Nouveau Post</span>
          </button>
        </div>
      </div>
      <div className="posts-grid">
        {posts.map((post) => (
          <div className="post-card" key={post.id}>
            <div className="post-image-container">
              <img
                src={`http://localhost:5001/${post.image}`}
                alt={post.title}
                className="post-image"
              />
            </div>
            <div className="post-content">
              <h3>{post.title}</h3>
              <p className="post-excerpt">{post.cont.substring(0, 100)}...</p>
              <div className="post-metadata">
                <span className="post-date">
                  <Calendar size={14} />
                  {new Date(post.datePublication).toLocaleDateString()}
                </span>
                <span className="post-views">
                  <Eye size={14} /> {Math.floor(Math.random() * 1000)} vues
                </span>
              </div>
              <div className="post-actions">
                <button
                  className="edit-btn"
                  onClick={() => setEditingPost(post)}
                >
                  <Edit size={16} /> Modifier
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDeletePost(post.id)}
                >
                  <Trash2 size={16} /> Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showNewPostModal && (
        <div className="modal-overlay">
          <div className="modal-content-blog-management">
            <div className="modal-header">
              <h3>Créer un nouveau post</h3>
              <button
                className="close-modal-btn"
                onClick={() => setShowNewPostModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <PostForm
              onSubmit={handleAddPost}
              onClose={() => setShowNewPostModal(false)}
            />
          </div>
        </div>
      )}

      {editingPost && (
        <div className="modal-overlay">
          <div className="modal-content-blog-management">
            <div className="modal-header">
              <h3>Modifier le post</h3>
              <button
                className="close-modal-btn"
                onClick={() => setEditingPost(null)}
              >
                <X size={18} />
              </button>
            </div>
            <PostForm
              post={editingPost}
              onSubmit={handleUpdatePost}
              onClose={() => setEditingPost(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogManagement;
