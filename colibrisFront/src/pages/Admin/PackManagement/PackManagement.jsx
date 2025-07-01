/*import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload } from "lucide-react";
import { getPacks, createPack, updatePack, deletePack, getPendingPurchases, grantPackAccess } from "../../Api/api1";
import "./PackManagement.css";
import { toast } from "react-toastify";

const PackManagement = () => {
  const [packs, setPacks] = useState([]);
  const [pendingPurchases, setPendingPurchases] = useState([]);
  const [editingPack, setEditingPack] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

  useEffect(() => {
    if (!token) {
      toast.error("Please log in as admin!");
      window.location.href = "/login";
      return;
    }

    const fetchPacks = async () => {
      try {
        const data = await getPacks();
        setPacks(data);
        setError(null);
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error.message);
        setError("Failed to fetch packs: " + (error.response?.data?.message || error.message));
      }
    };

    const fetchPendingPurchases = async () => {
      try {
        const data = await getPendingPurchases(token);
        setPendingPurchases(data);
        setError(null);
      } catch (error) {
        console.error("Fetch pending purchases error:", error.response?.data || error.message);
        setError("Failed to fetch pending purchases: " + (error.response?.data?.message || error.message));
      }
    };

    fetchPacks();
    fetchPendingPurchases();
  }, [token]);

  const ajouterPack = async (pack) => {
    try {
      const newPack = await createPack(pack, token);
      setPacks([...packs, newPack]);
      setShowForm(false);
      setError(null);
      setSuccess("Pack created successfully!");
      toast.success("Pack created successfully!");
    } catch (error) {
      console.error("Create pack error:", error.response?.data || error.message);
      setError("Error creating pack: " + (error.response?.data?.message || error.message));
      toast.error("Error creating pack!");
    }
  };

  const modifierPack = async (pack) => {
    try {
      const updatedPack = await updatePack(pack._id, pack, token);
      setPacks((prevPacks) => prevPacks.map((p) => (p._id === pack._id ? updatedPack : p)));
      setEditingPack(null);
      setShowForm(false);
      setError(null);
      setSuccess("Pack updated successfully!");
      toast.success("Pack updated successfully!");
    } catch (error) {
      console.error("Update pack error:", error.response?.data || error.message);
      setError("Error updating pack: " + (error.response?.data?.message || error.message));
      toast.error("Error updating pack!");
    }
  };

  const supprimerPack = async (id) => {
    try {
      await deletePack(id, token);
      setPacks((prevPacks) => prevPacks.filter((p) => p._id !== id));
      setError(null);
      setSuccess("Pack deleted successfully!");
      toast.success("Pack deleted successfully!");
    } catch (error) {
      console.error("Delete pack error:", error.response?.data || error.message);
      setError("Error deleting pack: " + (error.response?.data?.message || error.message));
      toast.error("Error deleting pack!");
    }
  };

  const grantAccess = async (userId, packId) => {
    try {
      await grantPackAccess(userId, packId, token);
      const data = await getPendingPurchases(token);
      setPendingPurchases(data);
      setError(null);
      setSuccess("Access granted successfully!");
      toast.success("Access granted successfully!");
    } catch (error) {
      console.error("Grant access error:", error.response?.data || error.message);
      setError("Error granting access: " + (error.response?.data?.message || error.message));
      toast.error("Error granting access!");
    }
  };

  const PackForm = ({ pack, onSubmit }) => {
    const [formData, setFormData] = useState(
      pack || {
        name: "",
        description: "",
        price: 0,
        points: 0,
        photo: null,
        preview: null,
        isDisplayed: false,
      }
    );

    useEffect(() => {
      if (pack) {
        setFormData({
          ...pack,
          preview: pack.photo ? `${BACKEND_URL}${pack.photo}` : null,
        });
      }
    }, [pack]);

    return (
      <form
        className="pack-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(formData);
        }}
      >
        <div className="form-group">
          <label htmlFor="photo-upload">Photo (jpg, jpeg, png)</label>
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
          <label htmlFor="name">Name</label>
          <input
            id="name"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <label htmlFor="price">Price (Dt)</label>
          <input
            id="price"
            type="number"
            placeholder="Price (Dt)"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            required
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label htmlFor="points">Points</label>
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

        <div className="form-group">
          <label htmlFor="isDisplayed">Display to Users</label>
          <input
            id="isDisplayed"
            type="checkbox"
            checked={formData.isDisplayed}
            onChange={(e) => setFormData({ ...formData, isDisplayed: e.target.checked })}
          />
        </div>

        <button type="submit" className="submit-btn">{pack ? "Update" : "Add"} Pack</button>
      </form>
    );
  };

  return (
    <div className="pack-container">
      <div className="pack-header">
        <h2><Package className="header-icon" /> Pack Management</h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingPack(null); setSuccess(null); }}>
          <Plus size={18} /> Add Pack
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && <PackForm pack={editingPack} onSubmit={editingPack ? modifierPack : ajouterPack} />}

      <h3>Packs</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Price</th>
            <th>Points</th>
            <th>Photo</th>
            <th>Displayed</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {packs.map((pack) => (
            <tr key={pack._id}>
              <td>{pack.name}</td>
              <td>{pack.description || "N/A"}</td>
              <td>{pack.price.toFixed(2)}</td>
              <td>{pack.points}</td>
              <td>
                {pack.photo ? (
                  <img
                    src={`${BACKEND_URL}${pack.photo}`}
                    alt={pack.name}
                    className="table-image"
                  />
                ) : (
                  "No image"
                )}
              </td>
              <td>{pack.isDisplayed ? "Yes" : "No"}</td>
              <td>
                <button
                  className="edit-btn"
                  onClick={() => {
                    setEditingPack(pack);
                    setShowForm(true);
                    setSuccess(null);
                  }}
                >
                  <Edit size={18} />
                </button>
                <button
                  className="delete-btn"
                  onClick={() => supprimerPack(pack._id)}
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Pending Purchase Requests</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>User Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Pack Name</th>
            <th>Location</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pendingPurchases.map((user) =>
            user.purchasedPacks
              .filter((p) => p.status === "pending")
              .map((pack) => (
                <tr key={`${user._id}-${pack.packId._id}`}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.number.join(", ")}</td>
                  <td>{pack.packId.name}</td>
                  <td>{pack.location}</td>
                  <td>
                    <button
                      className="submit-btn"
                      onClick={() => grantAccess(user._id, pack.packId._id)}
                    >
                      Grant Access
                    </button>
                  </td>
                </tr>
              ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PackManagement;*/
import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload } from "lucide-react";
import { getPacks, createPack, updatePack, deletePack, getPendingPurchases, grantPackAccess } from "../../../Api/api1";
import "./PackManagement.css";
import { toast } from "react-toastify";

const PackManagement = () => {
  const [packs, setPacks] = useState([]);
  const [pendingPurchases, setPendingPurchases] = useState([]);
  const [editingPack, setEditingPack] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const token = localStorage.getItem("authToken");
  const BACKEND_URL = "http://localhost:5001";

  useEffect(() => {
    if (!token) {
      toast.error("Please log in as admin!");
      window.location.href = "/login";
      return;
    }

    const fetchPacks = async () => {
      try {
        const data = await getPacks();
        setPacks(data);
        setError(null);
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error.message);
        setError("Failed to fetch packs: " + (error.response?.data?.message || error.message));
      }
    };

    const fetchPendingPurchases = async () => {
      try {
        const data = await getPendingPurchases(token);
        setPendingPurchases(data);
        setError(null);
      } catch (error) {
        console.error("Fetch pending purchases error:", error.response?.data || error.message);
        setError("Failed to fetch pending purchases: " + (error.response?.data?.message || error.message));
      }
    };

    fetchPacks();
    fetchPendingPurchases();
  }, [token]);

  const ajouterPack = async (pack) => {
    try {
      const newPack = await createPack(pack, token);
      setPacks([...packs, newPack]);
      setShowForm(false);
      setError(null);
      setSuccess("Pack created successfully!");
      toast.success("Pack created successfully!");
    } catch (error) {
      console.error("Create pack error:", error.response?.data || error.message);
      setError("Error creating pack: " + (error.response?.data?.message || error.message));
      toast.error("Error creating pack!");
    }
  };

  const modifierPack = async (pack) => {
    try {
      const updatedPack = await updatePack(pack._id, pack, token);
      setPacks((prevPacks) => prevPacks.map((p) => (p._id === pack._id ? updatedPack : p)));
      setEditingPack(null);
      setShowForm(false);
      setError(null);
      setSuccess("Pack updated successfully!");
      toast.success("Pack updated successfully!");
    } catch (error) {
      console.error("Update pack error:", error.response?.data || error.message);
      setError("Error updating pack: " + (error.response?.data?.message || error.message));
      toast.error("Error updating pack!");
    }
  };

  const supprimerPack = async (id) => {
    try {
      await deletePack(id, token);
      setPacks((prevPacks) => prevPacks.filter((p) => p._id !== id));
      setError(null);
      setSuccess("Pack deleted successfully!");
      toast.success("Pack deleted successfully!");
    } catch (error) {
      console.error("Delete pack error:", error.response?.data || error.message);
      setError("Error deleting pack: " + (error.response?.data?.message || error.message));
      toast.error("Error deleting pack!");
    }
  };

  const grantAccess = async (userId, packId) => {
    try {
      await grantPackAccess(userId, packId, token);
      const data = await getPendingPurchases(token);
      setPendingPurchases(data);
      setError(null);
      setSuccess("Access granted successfully!");
      toast.success("Access granted successfully!");
    } catch (error) {
      console.error("Grant access error:", error.response?.data || error.message);
      setError("Error granting access: " + (error.response?.data?.message || error.message));
      toast.error("Error granting access!");
    }
  };

  const PackForm = ({ pack, onSubmit }) => {
    const [formData, setFormData] = useState(
      pack || {
        name: "",
        description: "",
        price: 0,
        points: 0,
        photo: null,
        preview: null,
        isDisplayed: false,
        period: 2,
      }
    );

    useEffect(() => {
      if (pack) {
        setFormData({
          ...pack,
          preview: pack.photo ? `${BACKEND_URL}${pack.photo}` : null,
        });
      }
    }, [pack]);

    return (
      <form
        className="pack-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(formData);
        }}
      >
        <div className="form-group">
          <label htmlFor="photo-upload">Photo (jpg, jpeg, png)</label>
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
          <label htmlFor="name">Name</label>
          <input
            id="name"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
          <label htmlFor="price">Price (Dt)</label>
          <input
            id="price"
            type="number"
            placeholder="Price (Dt)"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
            required
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label htmlFor="points">Points</label>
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

        <div className="form-group">
          <label htmlFor="period">Access Period (Months)</label>
          <input
            id="period"
            type="number"
            placeholder="Access Period (Months)"
            value={formData.period}
            onChange={(e) => setFormData({ ...formData, period: Number(e.target.value) })}
            required
            min="1"
          />
        </div>

        <div className="form-group">
          <label htmlFor="isDisplayed">Display to Users</label>
          <input
            id="isDisplayed"
            type="checkbox"
            checked={formData.isDisplayed}
            onChange={(e) => setFormData({ ...formData, isDisplayed: e.target.checked })}
          />
        </div>

        <button type="submit" className="submit-btn">{pack ? "Update" : "Add"} Pack</button>
      </form>
    );
  };

  return (
    <div className="pack-container">
      <div className="pack-header">
        <h2><Package className="header-icon" /> Pack Management</h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingPack(null); setSuccess(null); }}>
          <Plus size={18} /> Add Pack
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && <PackForm pack={editingPack} onSubmit={editingPack ? modifierPack : ajouterPack} />}

      <h3>Packs</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Description</th>
            <th>Price</th>
            <th>Points</th>
            <th>Period (Months)</th>
            <th>Photo</th>
            <th>Displayed</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {packs.map((pack) => (
            <tr key={pack._id}>
              <td>{pack.name}</td>
              <td>{pack.description || "N/A"}</td>
              <td>{pack.price.toFixed(2)}</td>
              <td>{pack.points}</td>
              <td>{pack.period}</td>
              <td>
                {pack.photo ? (
                  <img
                    src={`${BACKEND_URL}${pack.photo}`}
                    alt={pack.name}
                    className="table-image"
                  />
                ) : (
                  "No image"
                )}
              </td>
              <td>{pack.isDisplayed ? "Yes" : "No"}</td>
              <td>
                <button
                  className="edit-btn"
                  onClick={() => {
                    setEditingPack(pack);
                    setShowForm(true);
                    setSuccess(null);
                  }}
                >
                  <Edit size={18} />
                </button>
                <button
                  className="delete-btn"
                  onClick={() => supprimerPack(pack._id)}
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Pending Purchase Requests</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>User Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Pack Name</th>
            <th>Location</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pendingPurchases.map((user) =>
            user.purchasedPacks
              .filter((p) => p.status === "pending")
              .map((pack) => (
                <tr key={`${user._id}-${pack.packId._id}`}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.number.join(", ")}</td>
                  <td>{pack.packId.name}</td>
                  <td>{pack.location}</td>
                  <td>
                    <button
                      className="submit-btn"
                      onClick={() => grantAccess(user._id, pack.packId._id)}
                    >
                      Grant Access
                    </button>
                  </td>
                </tr>
              ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PackManagement;