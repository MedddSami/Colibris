import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ActionsManagement.css";
import { Heart, PlusCircle, Edit, Trash2 } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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
    const [showDeleteDialog, setShowDeleteDialog] = useState(null);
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

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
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
                toast.success("Action updated successfully!");
            } else {
                const response = await axios.post(
                    "http://localhost:5001/admin/actions",
                    formData,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                setActions((prev) => [...prev, response.data.action]);
                toast.success("Action created successfully!");
            }
            setShowForm(false);
            setEditActionId(null);
            setFormData({ title: "", description: "", targetPoints: "", deadline: "" });
        } catch (error) {
            console.error("Error saving action:", error);
            toast.error(error.response?.data?.message || "Failed to save action.");
        }
    };

    const handleEdit = (action) => {
        setEditActionId(action._id);
        setFormData({
            title: action.title,
            description: action.description,
            targetPoints: action.targetPoints,
            deadline: action.deadline.split("T")[0],
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5001/admin/actions/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setActions((prev) => prev.filter((action) => action._id !== id));
            toast.success("Action deleted successfully!");
        } catch (error) {
            console.error("Error deleting action:", error);
            toast.error(error.response?.data?.message || "Failed to delete action.");
        }
        setShowDeleteDialog(null);
    };

    return (
        <div className="actions-container">
            <ToastContainer position="top-right" autoClose={2500} />
            <div className="actions-header">
                <h2>
                    <Heart className="header-icon" /> Gestion des Actions
                </h2>
                <button
                    className="submit-btn"
                    onClick={() => {
                        setShowForm(true);
                        setEditActionId(null);
                        setFormData({
                            title: "",
                            description: "",
                            targetPoints: "",
                            deadline: "",
                        });
                    }}
                >
                    <PlusCircle size={18} /> Créer une Action
                </button>
            </div>

            {error && <p className="error-message">{error}</p>}

            {showForm && (
                <div className="action-form">
                    <h3>{editActionId ? "Modifier l'Action" : "Créer une Nouvelle Action"}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Titre</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Objectif de Points</label>
                            <input
                                type="number"
                                name="targetPoints"
                                value={formData.targetPoints}
                                onChange={handleInputChange}
                                min="1"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Date Limite</label>
                            <input
                                type="date"
                                name="deadline"
                                value={formData.deadline}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-buttons">
                            <button type="submit" className="submit-btn">
                                {editActionId ? "Mettre à Jour" : "Créer"}
                            </button>
                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={() => setShowForm(false)}
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="table-wrapper">
                <table className="actions-table">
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
                                    <div className="progress-bar-container">
                                        <div
                                            className="progress-bar"
                                            style={{
                                                width: `${(action.currentPoints / action.targetPoints) * 100
                                                    }%`,
                                            }}
                                        />
                                        <span>{((action.currentPoints / action.targetPoints) * 100).toFixed(0)}%</span>
                                    </div>
                                </td>
                                <td>{new Date(action.deadline).toLocaleDateString()}</td>
                                <td className={`status-${action.status}`}>
                                    {action.status}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button
                                            className="edit-btn"
                                            onClick={() => handleEdit(action)}
                                        >
                                            <Edit size={18} /> Modifier
                                        </button>
                                        <button
                                            className="delete-btn"
                                            onClick={() => setShowDeleteDialog(action._id)}
                                        >
                                            <Trash2 size={18} /> Supprimer
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showDeleteDialog && (
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Etes-vous sûr de supprimer cette action ?</p>
                        <div className="dialog-buttons">
                            <button
                                className="delete-btn"
                                onClick={() => handleDelete(showDeleteDialog)}
                            >
                                Supprimer
                            </button>
                            <button
                                className="cancel-btn"
                                onClick={() => setShowDeleteDialog(null)}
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

export default ActionsManagement;