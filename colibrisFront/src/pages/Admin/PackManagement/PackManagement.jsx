import React, { useState, useEffect } from "react";
import { Package, Edit, Trash2, Plus, Upload, X } from "lucide-react";
import "./PackManagement.css";
import { getPacks, createPack, updatePack, deletePack, getPendingPurchases, grantPackAccess, rejectPackAccess } from "../../../Api/api1";
import { toast, ToastContainer } from "react-toastify";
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

const LocationDropdown = ({ location }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="sm-location-dropdown">
      <button
        className="sm-location-btn"
        onClick={() => setIsOpen(!isOpen)}
      >
        {"Voir localisation"}
        <span className="sm-location-icon">{isOpen ? '▲' : '▼'}</span>
      </button>
      {isOpen && (
        <div className="sm-location-content">
          <p>{location || "No location provided"}</p>
        </div>
      )}
    </div>
  );
};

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

  // Pagination state for packs
  const [currentPackPage, setCurrentPackPage] = useState(1);
  const [packsPerPage] = useState(5);

  // Pagination state for pending purchases
  const [currentPurchasePage, setCurrentPurchasePage] = useState(1);
  const [purchasesPerPage] = useState(5);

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
      setCurrentPackPage(1); // Reset to first page after adding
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
      const totalPages = Math.ceil((packs.length - 1) / packsPerPage);
      if (currentPackPage > totalPages && totalPages > 0) {
        setCurrentPackPage(totalPages);
      }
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
      toast.success("Accès accordé avec succès !");
      const totalPages = Math.ceil(
        pendingPurchases.reduce((acc, user) => acc + user.purchasedPacks.filter((p) => p.status === "pending").length, 0) / purchasesPerPage
      );
      if (currentPurchasePage > totalPages && totalPages > 0) {
        setCurrentPurchasePage(totalPages);
      }
    } catch (error) {
      console.error("Grant access error:", error.response?.data || error.message);
      toast.error("Error granting access: " + (error.response?.data?.message || error.message));
    }
    setShowGrantConfirm(null);
  };

  const rejectAccess = async (userId, packId) => {
    try {
      await rejectPackAccess(userId, packId, token);
      const data = await getPendingPurchases(token);
      setPendingPurchases(data);
      toast.success("Accès refusé avec succès !");
      const totalPages = Math.ceil(
        pendingPurchases.reduce((acc, user) => acc + user.purchasedPacks.filter((p) => p.status === "pending").length, 0) / purchasesPerPage
      );
      if (currentPurchasePage > totalPages && totalPages > 0) {
        setCurrentPurchasePage(totalPages);
      }
    } catch (error) {
      console.error("Reject access error:", error.response?.data || error.message);
      toast.error("Error rejecting access: " + (error.response?.data?.message || error.message));
    }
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
        collecteNumber: 1,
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

    const handleCancel = () => {
      setShowForm(false);
      setEditingPack(null);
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
            <h3>{pack ? "Modifier le paquet" : "Ajouter un paquet"}</h3>
            <button className="sm-close-btn" onClick={handleCancel}>
              <X size={18} />
            </button>
          </div>
          <div className="sm-modal-body">
            <form
              className="sm-article-form"
              onSubmit={(e) => {
                e.preventDefault();
                onSubmit(formData);
              }}
            >
              <div className="sm-form-group">
                <label>
                  Photo {!editingPack && <span className="sm-required">*</span>}
                </label>
                <div className="sm-image-upload-container">
                  <label className="sm-image-upload-label">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="sm-image-upload-input"
                      required={!editingPack && !formData.preview}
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
                    Titre <span className="sm-required">*</span>
                  </label>
                  <input
                    placeholder="Titre"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="sm-form-group">
                  <label>
                    Prix <span className="sm-required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Prix (TND)"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="sm-form-row">
                <div className="sm-form-group">
                  <label>
                    Points <span className="sm-required" >*</span>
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
                    Période (mois) <span className="sm-required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Période (mois)"
                    value={formData.period}
                    onChange={(e) => setFormData({ ...formData, period: Number(e.target.value) })}
                    required
                    min="1"
                  />
                </div>
              </div>
              <div className="sm-form-row">
                <div className="sm-form-group">
                  <label>
                    Nombre de collectes gratuites <span className="sm-required">*</span>
                  </label>
                  <input
                    type="number"
                    placeholder="Free Collections"
                    value={formData.collecteNumber}
                    onChange={(e) => setFormData({ ...formData, collecteNumber: Number(e.target.value) })}
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="sm-form-group">
                <label>Description</label>
                <input
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="sm-form-group sm-checkbox-group">
                <label className="sm-checkbox-label">
                  Afficher
                  <input
                    type="checkbox"
                    checked={formData.isDisplayed}
                    onChange={(e) => setFormData({ ...formData, isDisplayed: e.target.checked })}
                  />
                </label>
              </div>
              <div className="sm-action-buttons">
                <button type="submit" className="sm-submit-btn">
                  {pack ? "Modifier" : "Ajouter"}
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

  // Pagination logic for packs
  const indexOfLastPack = currentPackPage * packsPerPage;
  const indexOfFirstPack = indexOfLastPack - packsPerPage;
  const currentPacks = packs.slice(indexOfFirstPack, indexOfLastPack);
  const totalPackPages = Math.ceil(packs.length / packsPerPage);

  const paginatePacks = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPackPages) {
      setCurrentPackPage(pageNumber);
    }
  };

  // Pagination logic for pending purchases
  const allPendingPurchases = pendingPurchases.flatMap((user) =>
    user.purchasedPacks
      .filter((p) => p.status === "pending")
      .map((pack) => ({ user, pack }))
  );
  const indexOfLastPurchase = currentPurchasePage * purchasesPerPage;
  const indexOfFirstPurchase = indexOfLastPurchase - purchasesPerPage;
  const currentPurchases = allPendingPurchases.slice(indexOfFirstPurchase, indexOfLastPurchase);
  const totalPurchasePages = Math.ceil(allPendingPurchases.length / purchasesPerPage);

  const paginatePurchases = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPurchasePages) {
      setCurrentPurchasePage(pageNumber);
    }
  };

  return (
    <div className="sm-container">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
      <div className="sm-header">
        <h2><Package className="sm-header-icon" /> Gestion des paquets</h2>
        <button className="sm-add-btn" onClick={() => { setShowForm(true); setEditingPack(null); }}>
          <Plus size={18} /> Ajouter un paquet
        </button>
      </div>

      {showForm && <PackForm pack={editingPack} onSubmit={editingPack ? modifierPack : ajouterPack} />}

      <h3>Paquets</h3>
      <table className="sm-table">
        <thead>
          <tr>
            <th>Titre</th>
            <th>Description</th>
            <th>Prix</th>
            <th>Points</th>
            <th>Période (Months)</th>
            <th>Collectes Gratuites</th>
            <th>Photo</th>
            <th>Affiché</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentPacks.map((pack) => (
            <tr key={pack._id}>
              <td>{pack.name}</td>
              <td>{pack.description || "N/A"}</td>
              <td>{pack.price.toFixed(2)}</td>
              <td>{pack.points}</td>
              <td>{pack.period}</td>
              <td>{pack.collecteNumber}</td>
              <td>
                {pack.photo ? (
                  <img
                    src={`${BACKEND_URL}${pack.photo}`}
                    alt={pack.name}
                    className="sm-table-image"
                  />
                ) : (
                  "No image"
                )}
              </td>
              <td>{pack.isDisplayed ? "Yes" : "No"}</td>
              <td>
                <div className="sm-action-buttons">
                  <button
                    className="sm-edit-btn"
                    onClick={() => {
                      setEditingPack(pack);
                      setShowForm(true);
                    }}
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    className="sm-delete-btn"
                    onClick={() => setShowDeleteConfirm(pack._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {packs.length > packsPerPage && (
        <div className="sm-pagination">
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePacks(1)}
            disabled={currentPackPage === 1}
          >
            Premier
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePacks(currentPackPage - 1)}
            disabled={currentPackPage === 1}
          >
            Précédent
          </button>
          {Array.from({ length: totalPackPages }, (_, index) => (
            <button
              key={index + 1}
              className={`sm-pagination-btn ${currentPackPage === index + 1 ? "active" : ""}`}
              onClick={() => paginatePacks(index + 1)}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePacks(currentPackPage + 1)}
            disabled={currentPackPage === totalPackPages}
          >
            Suivant
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePacks(totalPackPages)}
            disabled={currentPackPage === totalPackPages}
          >
            Dernier
          </button>
          <span className="sm-pagination-info">
            Page {currentPackPage} sur {totalPackPages}
          </span>
        </div>
      )}

      {showDeleteConfirm && (
        <ConfirmationPopup
          isOpen={true}
          message="Etes-vous sur de supprimer ce paquet ?"
          onConfirm={() => supprimerPack(showDeleteConfirm)}
          onCancel={() => setShowDeleteConfirm(null)}
        />
      )}

      <h3>Achats en attente</h3>
      <table className="sm-table">
        <thead>
          <tr>
            <th>Nom prénom</th>
            <th>Email</th>
            <th>Numéro</th>
            <th>Paquet</th>
            <th>Localisation</th>
            <th>Option de livraison</th>
            <th>Date de livraison</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentPurchases.map(({ user, pack }) => (
            <tr key={`${user._id}-${pack.packId._id}`}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.number.join(", ")}</td>
              <td>{pack.packId.name}</td>
              <td>
                <LocationDropdown location={user.location} />
              </td>
              <td>{pack.deliveryOption === "custom" ? "Personnalisée" : "Collecte"}</td>
              <td>
                {pack.deliveryDate
                  ? new Date(pack.deliveryDate).toLocaleDateString("fr-TN")
                  : "N/A"}
              </td>
              <td>
                <div className="sm-action-buttons">
                  <button
                    className="sm-edit-btn"
                    onClick={() => setShowGrantConfirm({ userId: user._id, packId: pack.packId._id })}
                  >
                    Accepter
                  </button>
                  <button
                    className="sm-delete-btn"
                    onClick={() => setShowRejectConfirm({ userId: user._id, packId: pack.packId._id })}
                  >
                    Rejeter
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {allPendingPurchases.length > purchasesPerPage && (
        <div className="sm-pagination">
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePurchases(1)}
            disabled={currentPurchasePage === 1}
          >
            Premier
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePurchases(currentPurchasePage - 1)}
            disabled={currentPurchasePage === 1}
          >
            Précédent
          </button>
          {Array.from({ length: totalPurchasePages }, (_, index) => (
            <button
              key={index + 1}
              className={`sm-pagination-btn ${currentPurchasePage === index + 1 ? "active" : ""}`}
              onClick={() => paginatePurchases(index + 1)}
            >
              {index + 1}
            </button>
          ))}
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePurchases(currentPurchasePage + 1)}
            disabled={currentPurchasePage === totalPurchasePages}
          >
            Suivant
          </button>
          <button
            className="sm-pagination-btn"
            onClick={() => paginatePurchases(totalPurchasePages)}
            disabled={currentPurchasePage === totalPurchasePages}
          >
            Dernier
          </button>
          <span className="sm-pagination-info">
            Page {currentPurchasePage} sur {totalPurchasePages}
          </span>
        </div>
      )}

      {showGrantConfirm && (
        <ConfirmationPopup
          isOpen={true}
          message="Etes-vous sur de vouloir accorder l'accès à ce paquet ?"
          onConfirm={() => grantAccess(showGrantConfirm.userId, showGrantConfirm.packId)}
          onCancel={() => setShowGrantConfirm(null)}
        />
      )}

      {showRejectConfirm && (
        <ConfirmationPopup
          isOpen={true}
          message="Etes-vous sur de vouloir rejeter l'accès à ce paquet ?"
          onConfirm={() => rejectAccess(showRejectConfirm.userId, showRejectConfirm.packId)}
          onCancel={() => setShowRejectConfirm(null)}
        />
      )}
    </div>
  );
};

export default PackManagement;