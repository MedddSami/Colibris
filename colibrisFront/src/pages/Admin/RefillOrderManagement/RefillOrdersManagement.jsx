import React, { useState, useEffect } from "react";
import axios from "axios";
import { Package, CheckCircle, XCircle, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./RefillOrdersManagement.css";

const RefillOrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDropdownOpen, setIsDropdownOpen] = useState({});
    const [showConfirmDialog, setShowConfirmDialog] = useState(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(null);
    const rowsPerPage = 5;
    const token = localStorage.getItem("authToken");

    // Translation function for backend values
    const translateToFrench = (key, value) => {
        const translations = {
            status: {
                pending: "En attente",
                confirmed: "Confirmée",
                cancelled: "Annulée",
            },
            paymentMethod: {
                points: "Points",
                money: "Argent",
                hybrid: "Hybride",
            },
            deliveryOption: {
                custom: "Personnalisée",
                collection: "Collecte",
            },
        };
        return translations[key]?.[value] || value; // Return original value if no translation exists
    };

    useEffect(() => {
        if (!token) {
            setError("Aucun jeton d'authentification trouvé. Veuillez vous connecter.");
            toast.error("Aucun jeton d'authentification trouvé. Veuillez vous connecter.");
            return;
        }

        const fetchRefillOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/refill",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                console.log("Commandes de refill récupérées:", response.data);
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Échec de la récupération des commandes de refill:", error);
                const errorMessage =
                    error.response?.data?.message ||
                    "Échec du chargement des commandes de refill. Vérifiez votre connexion ou l'état du serveur.";
                setError(errorMessage);
                toast.error(errorMessage);
            }
        };
        fetchRefillOrders();
    }, [token]);

    const confirmOrder = async (id) => {
        try {
            await axios.patch(
                `http://localhost:5001/orders/confirm/${id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setOrders((prevOrders) =>
                prevOrders.map((order) =>
                    order._id === id ? { ...order, status: "confirmed" } : order
                )
            );
            setError(null);
            toast.success("Commande confirmée avec succès !");
        } catch (error) {
            console.error("Erreur lors de la confirmation de la commande:", error);
            const errorMessage =
                error.response?.data?.message || "Échec de la confirmation de la commande. Vérifiez les données des articles.";
            setError(errorMessage);
            toast.error(errorMessage);
        }
        setShowConfirmDialog(null);
    };

    const deleteOrder = async (id) => {
        try {
            const response = await axios.delete(`http://localhost:5001/orders/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setOrders((prevOrders) => prevOrders.filter((order) => order._id !== id));
            toast.success(response.data.message || "Commande supprimée avec succès !");
        } catch (error) {
            console.error("Erreur lors de la suppression de la commande:", error);
            const errorMessage =
                error.response?.data?.message || "Échec de la suppression de la commande.";
            setError(errorMessage);
            toast.error(errorMessage);
        }
        setShowDeleteDialog(null);
    };

    const toggleDropdown = (key) => {
        setIsDropdownOpen((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const indexOfLastOrder = currentPage * rowsPerPage;
    const indexOfFirstOrder = indexOfLastOrder - rowsPerPage;
    const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
    const totalPages = Math.ceil(orders.length / rowsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="om-container">
            <ToastContainer position="top-right" autoClose={2500} hideProgressBar closeOnClick pauseOnHover />
            <div className="om-header">
                <h2>
                    <Package className="om-header-icon" /> Gestion des Commandes de Refill
                </h2>
            </div>

            {error && <p className="om-error">{error}</p>}

            <div className="om-table-wrapper">
                <table className="om-table">
                    <thead>
                        <tr>
                            <th>Produits</th>
                            <th>Prix Total</th>
                            <th>Total des Points</th>
                            <th>Points Utilisés</th>
                            <th>Méthode de Paiement</th>
                            <th>Option de Livraison</th>
                            <th>Date de Livraison</th>
                            <th>Informations Utilisateur</th>
                            <th>Localisation</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentOrders.map((order, index) => (
                            <tr key={order._id} className={index % 2 === 0 ? "om-row-even" : "om-row-odd"}>
                                <td>
                                    <div className="om-dropdown">
                                        <button
                                            className="om-dropdown-toggle"
                                            onClick={() => toggleDropdown(`items-${order._id}`)}
                                        >
                                            Voir {order.items.length} produit{order.items.length > 1 ? "s" : ""}
                                            {isDropdownOpen[`items-${order._id}`] ? (
                                                <ChevronUp size={16} />
                                            ) : (
                                                <ChevronDown size={16} />
                                            )}
                                        </button>
                                        {isDropdownOpen[`items-${order._id}`] && (
                                            <div className="om-dropdown-content om-items-dropdown">
                                                {order.items.map((item) => (
                                                    <div key={item.article?._id || item._id} className="om-item">
                                                        {item.article?.nom || "Article inconnu"} (Qté: {item.quantity}, Volume: {item.volume || "N/A"})
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td>{(order.totalPrice || 0).toFixed(2)} TND</td>
                                <td>{order.totalPoints || 0}</td>
                                <td>{order.pointsUsed || 0}</td>
                                <td>{translateToFrench("paymentMethod", order.paymentMethod)}</td>
                                <td>{translateToFrench("deliveryOption", order.deliveryOption)}</td>
                                <td>{new Date(order.deliveryDate).toLocaleDateString("fr-FR")}</td>
                                <td>
                                    <div className="om-dropdown">
                                        <button
                                            className="om-dropdown-toggle"
                                            onClick={() => toggleDropdown(`user-${order._id}`)}
                                        >
                                            {order.userInfo.name}
                                            {isDropdownOpen[`user-${order._id}`] ? (
                                                <ChevronUp size={16} />
                                            ) : (
                                                <ChevronDown size={16} />
                                            )}
                                        </button>
                                        {isDropdownOpen[`user-${order._id}`] && (
                                            <div className="om-dropdown-content">
                                                <div>Email: {order.userInfo.email}</div>
                                                <div>Téléphone: {order.userInfo.number || "Non spécifié"}</div>
                                                <div>Localisation: {order.userInfo.location || "Non spécifiée"}</div>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td>
                                    <div className="om-dropdown">
                                        <button
                                            className="om-dropdown-toggle"
                                            onClick={() => toggleDropdown(`location-${order._id}`)}
                                        >
                                            {order.userInfo.location ? "Voir Localisation" : "Non spécifiée"}
                                            {isDropdownOpen[`location-${order._id}`] ? (
                                                <ChevronUp size={16} />
                                            ) : (
                                                <ChevronDown size={16} />
                                            )}
                                        </button>
                                        {isDropdownOpen[`location-${order._id}`] && (
                                            <div className="om-dropdown-content">
                                                <div>{order.userInfo.location || "Non spécifiée"}</div>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className={`om-status om-status-${order.status}`}>
                                    {translateToFrench("status", order.status)}
                                </td>
                                <td>
                                    <div className="om-actions">
                                        {order.status === "pending" ? (
                                            <>
                                                <button
                                                    className="om-btn om-btn-confirm"
                                                    onClick={() => setShowConfirmDialog(order._id)}
                                                >
                                                    <CheckCircle size={16} /> Confirmer
                                                </button>
                                                <button
                                                    className="om-btn om-btn-delete"
                                                    onClick={() => setShowDeleteDialog(order._id)}
                                                >
                                                    <Trash2 size={16} /> Supprimer
                                                </button>
                                            </>
                                        ) : (
                                            <span>
                                                {order.status === "confirmed" ? (
                                                    <CheckCircle size={20} className="om-status-icon" />
                                                ) : (
                                                    <XCircle size={20} className="om-status-icon" />
                                                )}
                                            </span>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showConfirmDialog && (
                <div className="om-dialog-overlay">
                    <div className="om-dialog">
                        <p>Êtes-vous sûr de vouloir confirmer cette commande ?</p>
                        <div className="om-dialog-buttons">
                            <button
                                className="om-btn om-btn-confirm"
                                onClick={() => confirmOrder(showConfirmDialog)}
                            >
                                Confirmer
                            </button>
                            <button
                                className="om-btn om-btn-cancel"
                                onClick={() => setShowConfirmDialog(null)}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteDialog && (
                <div className="om-dialog-overlay">
                    <div className="om-dialog">
                        <p>Êtes-vous sûr de vouloir supprimer cette commande ?</p>
                        <div className="om-dialog-buttons">
                            <button
                                className="om-btn om-btn-delete"
                                onClick={() => deleteOrder(showDeleteDialog)}
                            >
                                Supprimer
                            </button>
                            <button
                                className="om-btn om-btn-cancel"
                                onClick={() => setShowDeleteDialog(null)}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="om-pagination">
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index + 1}
                        onClick={() => paginate(index + 1)}
                        className={currentPage === index + 1 ? "om-btn om-btn-active" : "om-btn"}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default RefillOrdersManagement;