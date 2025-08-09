import React, { useState, useEffect } from "react";
import { Award, Edit, Save } from "lucide-react";
import "./BadgeManagement.css";
import { getBadgeCriteria, updateBadgeCriteria } from "../../../Api/api1";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const BadgeManagement = () => {
    const [criteria, setCriteria] = useState({
        colibriBeeMax: 499,
        colibriSaphirMin: 500,
        colibriSaphirMax: 1499,
        colibriMalachiteMin: 1500,
    });
    const [editing, setEditing] = useState(false);
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchCriteria = async () => {
            try {
                const data = await getBadgeCriteria(token);
                setCriteria({
                    colibriBeeMax: data.colibriBeeMax || 499,
                    colibriSaphirMin: data.colibriSaphirMin || 500,
                    colibriSaphirMax: data.colibriSaphirMax || 1499,
                    colibriMalachiteMin: data.colibriMalachiteMin || 1500,
                });
            } catch (error) {
                console.error("Fetch badge criteria error:", error.response?.data || error.message);
                toast.error("Failed to fetch badge criteria: " + (error.response?.data?.message || error.message));
            }
        };
        fetchCriteria();
    }, [token]);

    const handleUpdate = async () => {
        try {
            if (
                criteria.colibriBeeMax >= criteria.colibriSaphirMin ||
                criteria.colibriSaphirMax >= criteria.colibriMalachiteMin ||
                criteria.colibriSaphirMin > criteria.colibriSaphirMax
            ) {
                toast.error("Invalid points ranges: Ensure ranges are non-overlapping and in order.");
                return;
            }
            await updateBadgeCriteria(criteria, token);
            setEditing(false);
            toast.success("Badge criteria updated successfully!");
        } catch (error) {
            console.error("Update badge criteria error:", error.response?.data || error.message);
            toast.error("Error updating badge criteria: " + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="sm-container">
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop closeOnClick pauseOnHover />
            <div className="sm-header">
                <h2><Award className="sm-header-icon" /> Gestion des Badges</h2>
                <button className="sm-add-btn" onClick={() => setEditing(true)}>
                    <Edit size={18} /> Modifier les Critères
                </button>
            </div>

            <div className="sm-form-group">
                <h3>Critères des Badges</h3>
                {editing ? (
                    <form
                        className="sm-article-form"
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleUpdate();
                        }}
                    >
                        <div className="sm-form-row">
                            <div className="sm-form-group">
                                <label>
                                    Colibri Bee (Max Points) <span className="sm-required">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={criteria.colibriBeeMax}
                                    onChange={(e) =>
                                        setCriteria({ ...criteria, colibriBeeMax: Number(e.target.value) })
                                    }
                                    required
                                    min="0"
                                />
                            </div>
                            <div className="sm-form-group">
                                <label>
                                    Colibri Saphir (Min Points) <span className="sm-required">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={criteria.colibriSaphirMin}
                                    onChange={(e) =>
                                        setCriteria({ ...criteria, colibriSaphirMin: Number(e.target.value) })
                                    }
                                    required
                                    min="0"
                                />
                            </div>
                        </div>
                        <div className="sm-form-row">
                            <div className="sm-form-group">
                                <label>
                                    Colibri Saphir (Max Points) <span className="sm-required">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={criteria.colibriSaphirMax}
                                    onChange={(e) =>
                                        setCriteria({ ...criteria, colibriSaphirMax: Number(e.target.value) })
                                    }
                                    required
                                    min="0"
                                />
                            </div>
                            <div className="sm-form-group">
                                <label>
                                    Colibri Malachite (Min Points) <span className="sm-required">*</span>
                                </label>
                                <input
                                    type="number"
                                    value={criteria.colibriMalachiteMin}
                                    onChange={(e) =>
                                        setCriteria({ ...criteria, colibriMalachiteMin: Number(e.target.value) })
                                    }
                                    required
                                    min="0"
                                />
                            </div>
                        </div>
                        <div className="sm-action-buttons">
                            <button type="submit" className="sm-submit-btn">
                                <Save size={18} /> Enregistrer
                            </button>
                            <button
                                type="button"
                                className="sm-cancel-btn"
                                onClick={() => setEditing(false)}
                            >
                                Annuler
                            </button>
                        </div>
                    </form>
                ) : (
                    <table className="sm-table">
                        <thead>
                            <tr>
                                <th>Badge</th>
                                <th>Points Range</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Colibri Bee</td>
                                <td>0 - {criteria.colibriBeeMax} points</td>
                            </tr>
                            <tr>
                                <td>Colibri Saphir</td>
                                <td>{criteria.colibriSaphirMin} - {criteria.colibriSaphirMax} points</td>
                            </tr>
                            <tr>
                                <td>Colibri Malachite</td>
                                <td>{criteria.colibriMalachiteMin}+ points</td>
                            </tr>
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default BadgeManagement;