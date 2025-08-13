import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./ActionsManagement.css";
import { Heart, Plus, Edit, Trash2, X } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Move ActionForm outside to prevent re-creation
const ActionForm = React.memo(({ editActionId, formData, setFormData, handleSubmit, setShowForm, error }) => {
    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }, [setFormData]);

    return (
        <div className="am-modal">
            <div className="am-modal-content">
                <div className="am-modal-header">
                    <h3>{editActionId ? "Modifier l'Action" : "Créer une Nouvelle Action"}</h3>
                    <button className="am-close-btn" onClick={() => setShowForm(false)}>
                        <X size={18} />
                    </button>
                </div>
                <div className="am-modal-body">
                    {error && <p className="am-error-message">{error}</p>}
                    <form className="am-action-form" onSubmit={handleSubmit}>
                        <div className="am-form-group">
                            <label>
                                Titre <span className="am-required">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="Titre"
                                required
                            />
                        </div>
                        <div className="am-form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Description"
                            />
                        </div>
                        <div className="am-form-group">
                            <label>
                                Objectif de Points <span className="am-required">*</span>
                            </label>
                            <input
                                type="number"
                                name="targetPoints"
                                value={formData.targetPoints}
                                onChange={handleInputChange}
                                placeholder="Objectif de Points"
                                min="1"
                                required
                            />
                        </div>
                        <div className="am-form-group">
                            <label>
                                Date Limite <span className="am-required">*</span>
                            </label>
                            <input
                                type="date"
                                name="deadline"
                                value={formData.deadline}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="am-action-buttons">
                            <button type="submit" className="am-submit-btn">
                                {editActionId ? "Modifier" : "Créer"}
                            </button>
                            <button
                                type="button"
                                className="am-cancel-btn"
                                onClick={() => setShowForm(false)}
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
});

const ConfirmationPopup = ({ isOpen, message, onConfirm, onCancel }) => {
    if (!isOpen) return null;
    return (
        <div className="am-confirmation-popup">
            <div className="am-confirmation-popup-content">
                <p className="am-confirmation-popup-message">{message}</p>
                <div className="am-confirmation-popup-actions">
                    <button className="am-confirmation-popup-confirm" onClick={onConfirm}>
                        Confirmer
                    </button>
                    <button className="am-confirmation-popup-cancel" onClick={onCancel}>
                        Annuler
                    </button>
                </div>
            </div>
        </div>
    );
};

const ActionsManagement = () => {
    const [actions, setActions] = useState([]);
    const [error, setError] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editActionId, setEditActionId] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        targetPoints: "",
        deadline: "",
    });
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmConfig, setConfirmConfig] = useState({
        message: "",
        onConfirm: () => { },
    });
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchActions = async () => {
            try {
                const response = await axios.get("http://localhost:5001/admin/actions", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setActions(response.data.actions);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch actions:", error);
                setError(error.response?.data?.message || "Failed to load actions.");
            }
        };
        fetchActions();
    }, [token]);

    const handleSubmit = useCallback(
        async (e) => {
            e.preventDefault();
            try {
                if (!formData.title || !formData.targetPoints || !formData.deadline) {
                    setError("Title, target points, and deadline are required.");
                    return;
                }
                if (formData.targetPoints <= 0) {
                    setError("Target points must be greater than 0.");
                    return;
                }

                if (editActionId) {
                    await axios.patch(
                        `http://localhost:5001/admin/actions/${editActionId}`,
                        formData,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    setActions((prev) =>
                        prev.map((action) =>
                            action._id === editActionId ? { ...action, ...formData } : action
                        )
                    );
                    toast.success("Action mise à jour avec succès !");
                } else {
                    const response = await axios.post(
                        "http://localhost:5001/admin/actions",
                        formData,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );
                    setActions((prev) => [...prev, response.data.action]);
                    toast.success("Action créée avec succès !");
                }
                setShowForm(false);
                setEditActionId(null);
                setFormData({ title: "", description: "", targetPoints: "", deadline: "" });
                setError(null);
            } catch (error) {
                console.error("Error saving action:", error);
                setError(error.response?.data?.message || "Failed to save action.");
                toast.error(error.response?.data?.message || "Failed to save action.");
            }
        },
        [editActionId, formData, token]
    );

    const handleEdit = useCallback((action) => {
        setEditActionId(action._id);
        setFormData({
            title: action.title,
            description: action.description,
            targetPoints: action.targetPoints,
            deadline: action.deadline.split("T")[0],
        });
        setShowForm(true);
    }, []);

    const handleDelete = useCallback(
        async (id) => {
            try {
                await axios.delete(`http://localhost:5001/admin/actions/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setActions((prev) => prev.filter((action) => action._id !== id));
                toast.success("Action supprimée avec succès !");
            } catch (error) {
                console.error("Error deleting action:", error);
                toast.error(error.response?.data?.message || "Failed to delete action.");
            }
            setShowConfirm(false);
        },
        [token]
    );

    return (
        <div className="am-container">
            <ToastContainer position="top-right" autoClose={2500} />
            <div className="am-header">
                <h2>
                    <Heart className="am-header-icon" /> Gestion des Actions
                </h2>
                <button
                    className="am-add-btn"
                    onClick={() => {
                        setShowForm(true);
                        setEditActionId(null);
                        setFormData({
                            title: "",
                            description: "",
                            targetPoints: "",
                            deadline: "",
                        });
                        setError(null);
                    }}
                >
                    <Plus size={18} /> Créer une Action
                </button>
            </div>

            {error && !showForm && <p className="am-error-message">{error}</p>}

            {showForm && (
                <ActionForm
                    editActionId={editActionId}
                    formData={formData}
                    setFormData={setFormData}
                    handleSubmit={handleSubmit}
                    setShowForm={setShowForm}
                    error={error}
                />
            )}

            <div className="am-table-wrapper">
                <table className="am-table">
                    <thead>
                        <tr>
                            <th>Titre</th>
                            <th>Description</th>
                            <th>Points Actuels</th>
                            <th>Objectif de Points</th>
                            <th>Progression</th>
                            <th>Date Limite</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {actions.map((action) => (
                            <tr key={action._id}>
                                <td>{action.title}</td>
                                <td>{action.description}</td>
                                <td>{action.currentPoints || 0}</td>
                                <td>{action.targetPoints}</td>
                                <td>
                                    <div className="am-progress-bar-container">
                                        <div
                                            className="am-progress-bar"
                                            style={{
                                                width: `${(action.currentPoints / action.targetPoints) * 100}%`,
                                            }}
                                        />
                                        <span>{((action.currentPoints / action.targetPoints) * 100).toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td>{new Date(action.deadline).toLocaleDateString()}</td>
                                <td className={`am-status-${action.status}`}>
                                    {action.status}
                                </td>
                                <td>
                                    <div className="am-action-buttons">
                                        <button
                                            className="am-edit-btn"
                                            onClick={() => handleEdit(action)}
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            className="am-delete-btn"
                                            onClick={() => {
                                                setConfirmConfig({
                                                    message: "Voulez-vous vraiment supprimer cette action ?",
                                                    onConfirm: () => handleDelete(action._id),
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
            </div>

            <ConfirmationPopup
                isOpen={showConfirm}
                message={confirmConfig.message}
                onConfirm={confirmConfig.onConfirm}
                onCancel={() => setShowConfirm(false)}
            />
        </div>
    );
};

export default ActionsManagement;