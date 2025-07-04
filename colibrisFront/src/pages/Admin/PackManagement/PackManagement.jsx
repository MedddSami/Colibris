/*import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload } from "lucide-react";
import { getPacks, createPack, updatePack, deletePack, getPendingPurchases, grantPackAccess } from "../../../Api/api1";
import "./PackManagement.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PackManagement = () => {
  const [packs, setPacks] = useState([]);
  const [pendingPurchases, setPendingPurchases] = useState([]);
  const [editingPack, setEditingPack] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showGrantConfirm, setShowGrantConfirm] = useState(null);
  const [showRejectConfirm, setShowRejectConfirm] = useState(null);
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
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error.message);
        toast.error("Failed to fetch packs: " + (error.response?.data?.message || error.message));
      }
    };

    const fetchPendingPurchases = async () => {
      try {
        const data = await getPendingPurchases(token);
        setPendingPurchases(data);
      } catch (error) {
        console.error("Fetch pending purchases error:", error.response?.data || error.message);
        toast.error("Failed to fetch pending purchases: " + (error.response?.data?.message || error.message));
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
      toast.success("Paquet créé avec succès !");
    } catch (error) {
      console.error("Create pack error:", error.response?.data || error.message);
      toast.error("Error creating pack: " + (error.response?.data?.message || error.message));
    }
  };

  const modifierPack = async (pack) => {
    try {
      const updatedPack = await updatePack(pack._id, pack, token);
      setPacks((prevPacks) => prevPacks.map((p) => (p._id === pack._id ? updatedPack : p)));
      setEditingPack(null);
      setShowForm(false);
      toast.success("Paquet mis à jour avec succès !");
    } catch (error) {
      console.error("Update pack error:", error.response?.data || error.message);
      toast.error("Error updating pack: " + (error.response?.data?.message || error.message));
    }
  };

  const supprimerPack = async (id) => {
    try {
      await deletePack(id, token);
      setPacks((prevPacks) => prevPacks.filter((p) => p._id !== id));
      toast.success("Paquet supprimé avec succès !");
    } catch (error) {
      console.error("Delete pack error:", error.response?.data || error.message);
      toast.error("Error deleting pack: " + (error.response?.data?.message || error.message));
    }
    setShowDeleteConfirm(null);
  };

  const grantAccess = async (userId, packId) => {
    try {
      await grantPackAccess(userId, packId, token);
      const data = await getPendingPurchases(token);
      setPendingPurchases(data);
      toast.success("Access granted successfully!");
    } catch (error) {
      console.error("Grant access error:", error.response?.data || error.message);
      toast.error("Error granting access: " + (error.response?.data?.message || error.message));
    }
    setShowGrantConfirm(null);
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
          <label htmlFor="name">Titre</label>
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
          <label htmlFor="price">Prix (Dt)</label>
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
          <label htmlFor="period">Période d'accès (Mois)</label>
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
          <label htmlFor="isDisplayed">Afficher</label>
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
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
      <div className="pack-header">
        <h2><Package className="header-icon" /> Gestion des paquets</h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingPack(null); }}>
          <Plus size={18} /> Ajouter un paquet
        </button>
      </div>

      {showForm && <PackForm pack={editingPack} onSubmit={editingPack ? modifierPack : ajouterPack} />}

      <h3>Paquets</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Description</th>
            <th>Prix</th>
            <th>Points</th>
            <th>Période (Months)</th>
            <th>Photo</th>
            <th>Affiché</th>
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
                  className="edit-btn pack-edit-btn"
                  onClick={() => {
                    setEditingPack(pack);
                    setShowForm(true);
                  }}
                >
                  <Edit size={18} />
                </button>
                <button
                  className="delete-btn pack-delete-btn"
                  onClick={() => setShowDeleteConfirm(pack._id)}
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showDeleteConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de supprimer ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"
                onClick={() => supprimerPack(showDeleteConfirm)}
              >
                Supprimer
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      <h3>Achats en attente</h3>
      <table className="pack-table">
        <thead>
          <tr>
            <th>Nom prénom</th>
            <th>Email</th>
            <th>Numéro</th>
            <th>Paquet</th>
            <th>Localisation</th>
            <th>Option de livraison</th>
            <th>Date de livraison</th>
            <th>Paiement par points</th>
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
                  <td>{pack.deliveryOption === "custom" ? "Personnalisée" : "Collecte"}</td>
                  <td>
                    {pack.deliveryDate
                      ? new Date(pack.deliveryDate).toLocaleDateString("fr-TN")
                      : "N/A"}
                  </td>
                  <td>{pack.usePoints ? "Oui" : "Non"}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="submit-btn pending-grant-btn"
                        onClick={() => setShowGrantConfirm({ userId: user._id, packId: pack.packId._id })}
                      >
                        Grant Access
                      </button>
                      <button
                        className="delete-btn pending-delete-btn"
                        onClick={() => setShowRejectConfirm({ userId: user._id, packId: pack.packId._id })}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
          )}
        </tbody>
      </table>

      {showGrantConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de vouloir accorder l'accès à ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"
                onClick={() => grantAccess(showGrantConfirm.userId, showGrantConfirm.packId)}
              >
                Donner Accès
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowGrantConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {showRejectConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de vouloir rejeter l'accès à ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"

              >
                Rejeter
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowRejectConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackManagement;*/
import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload } from "lucide-react";
import { getPacks, createPack, updatePack, deletePack, getPendingPurchases, grantPackAccess } from "../../../Api/api1";
import "./PackManagement.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PackManagement = () => {
  const [packs, setPacks] = useState([]);
  const [pendingPurchases, setPendingPurchases] = useState([]);
  const [editingPack, setEditingPack] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showGrantConfirm, setShowGrantConfirm] = useState(null);
  const [showRejectConfirm, setShowRejectConfirm] = useState(null);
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
      } catch (error) {
        console.error("Fetch packs error:", error.response?.data || error.message);
        toast.error("Failed to fetch packs: " + (error.response?.data?.message || error.message));
      }
    };

    const fetchPendingPurchases = async () => {
      try {
        const data = await getPendingPurchases(token);
        setPendingPurchases(data);
      } catch (error) {
        console.error("Fetch pending purchases error:", error.response?.data || error.message);
        toast.error("Failed to fetch pending purchases: " + (error.response?.data?.message || error.message));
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
      toast.success("Paquet créé avec succès !");
    } catch (error) {
      console.error("Create pack error:", error.response?.data || error.message);
      toast.error("Error creating pack: " + (error.response?.data?.message || error.message));
    }
  };

  const modifierPack = async (pack) => {
    try {
      const updatedPack = await updatePack(pack._id, pack, token);
      setPacks((prevPacks) => prevPacks.map((p) => (p._id === pack._id ? updatedPack : p)));
      setEditingPack(null);
      setShowForm(false);
      toast.success("Paquet mis à jour avec succès !");
    } catch (error) {
      console.error("Update pack error:", error.response?.data || error.message);
      toast.error("Error updating pack: " + (error.response?.data?.message || error.message));
    }
  };

  const supprimerPack = async (id) => {
    try {
      await deletePack(id, token);
      setPacks((prevPacks) => prevPacks.filter((p) => p._id !== id));
      toast.success("Paquet supprimé avec succès !");
    } catch (error) {
      console.error("Delete pack error:", error.response?.data || error.message);
      toast.error("Error deleting pack: " + (error.response?.data?.message || error.message));
    }
    setShowDeleteConfirm(null);
  };

  const grantAccess = async (userId, packId) => {
    try {
      await grantPackAccess(userId, packId, token);
      const data = await getPendingPurchases(token);
      setPendingPurchases(data);
      toast.success("Access granted successfully!");
    } catch (error) {
      console.error("Grant access error:", error.response?.data || error.message);
      toast.error("Error granting access: " + (error.response?.data?.message || error.message));
    }
    setShowGrantConfirm(null);
  };

  const rejectAccess = (userId, packId) => {
    toast.success("Access rejected successfully!");
    setShowRejectConfirm(null);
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
          <label htmlFor="name">Titre</label>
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
          <label htmlFor="price">Prix (Dt)</label>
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
          <label htmlFor="period">Période d'accès (Mois)</label>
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
          <label htmlFor="isDisplayed">Afficher</label>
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
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
      <div className="pack-header">
        <h2><Package className="header-icon" /> Gestion des paquets</h2>
        <button className="add-btn" onClick={() => { setShowForm(true); setEditingPack(null); }}>
          <Plus size={18} /> Ajouter un paquet
        </button>
      </div>

      {showForm && <PackForm pack={editingPack} onSubmit={editingPack ? modifierPack : ajouterPack} />}

      <h3>Paquets</h3>
      <div className="table-container">
        <table className="pack-table">
          <thead>
            <tr>
              <th>Titre</th>
              <th>Description</th>
              <th>Prix</th>
              <th>Points</th>
              <th>Période (Months)</th>
              <th>Photo</th>
              <th>Affiché</th>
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
                    className="edit-btn pack-edit-btn"
                    onClick={() => {
                      setEditingPack(pack);
                      setShowForm(true);
                    }}
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    className="delete-btn pack-delete-btn"
                    onClick={() => setShowDeleteConfirm(pack._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDeleteConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de supprimer ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"
                onClick={() => supprimerPack(showDeleteConfirm)}
              >
                Supprimer
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      <h3>Achats en attente</h3>
      <div className="table-container">
        <table className="pack-table">
          <thead>
            <tr>
              <th>Nom prénom</th>
              <th>Email</th>
              <th>Numéro</th>
              <th>Paquet</th>
              <th>Localisation</th>
              <th>Option de livraison</th>
              <th>Date de livraison</th>
              <th>Paiement par points</th>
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
                    <td>{pack.deliveryOption === "custom" ? "Personnalisée" : "Collecte"}</td>
                    <td>
                      {pack.deliveryDate
                        ? new Date(pack.deliveryDate).toLocaleDateString("fr-TN")
                        : "N/A"}
                    </td>
                    <td>{pack.usePoints ? "Oui" : "Non"}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="grant-access-btn"
                          onClick={() => setShowGrantConfirm({ userId: user._id, packId: pack.packId._id })}
                        >
                          Donner accès
                        </button>
                        <button
                          className="reject-access-btn"
                          onClick={() => setShowRejectConfirm({ userId: user._id, packId: pack.packId._id })}
                        >
                          Rejeter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {showGrantConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de vouloir accorder l'accès à ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"
                onClick={() => grantAccess(showGrantConfirm.userId, showGrantConfirm.packId)}
              >
                Donner Accès
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowGrantConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {showRejectConfirm && (
        <div className="confirmation-popup">
          <div className="confirmation-popup-content">
            <div className="confirmation-popup-message">
              Etes-vous sur de vouloir rejeter l'accès à ce paquet ?
            </div>
            <div className="confirmation-popup-actions">
              <button
                className="confirmation-popup-confirm"
                onClick={() => rejectAccess(showRejectConfirm.userId, showRejectConfirm.packId)}
              >
                Rejeter
              </button>
              <button
                className="confirmation-popup-cancel"
                onClick={() => setShowRejectConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PackManagement;