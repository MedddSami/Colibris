/*import React, { useState, useEffect } from "react";
import axios from "axios";
import "./OrdersManagement.css";
import { Package, CheckCircle, XCircle, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const OrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDropdownOpen, setIsDropdownOpen] = useState({});
    const [showConfirmDialog, setShowConfirmDialog] = useState(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(null);
    const rowsPerPage = 5;
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/shop",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch shop orders:", error);
                setError(error.response?.data?.message || "Failed to load shop orders.");
            }
        };
        fetchOrders();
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
            console.error("Error confirming shop order:", error);
            setError(error.response?.data?.message || "Failed to confirm shop order.");
            toast.error("Failed to confirm shop order.");
        }
        setShowConfirmDialog(null);
    };

    const deleteOrder = async (id) => {
        try {
            // Replace with actual delete request when ready
            // await axios.delete(`http://localhost:5001/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setOrders((prevOrders) => prevOrders.filter((order) => order._id !== id));
            toast.success("Order deleted successfully!");
        } catch (error) {
            toast.error("Failed to delete order.");
        }
        setShowDeleteDialog(null);
    };

    const toggleDropdown = (orderId) => {
        setIsDropdownOpen((prev) => ({
            ...prev,
            [orderId]: !prev[orderId],
        }));
    };

    // Pagination logic
    const indexOfLastOrder = currentPage * rowsPerPage;
    const indexOfFirstOrder = indexOfLastOrder - rowsPerPage;
    const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
    const totalPages = Math.ceil(orders.length / rowsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="orders-container">
            <ToastContainer position="top-right" autoClose={2500} />
            <div className="orders-header">
                <h2>
                    <Package className="header-icon" /> Gestion des Commandes Shop
                </h2>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="table-wrapper">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Produits</th>
                            <th>Prix total</th>
                            <th>Total des points</th>
                            <th>Points utilisés</th>
                            <th>Méthode de paiement</th>
                            <th>Options de livraison</th>
                            <th>Date de livraison</th>
                            <th>Informations d'utilisateur</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentOrders.map((order) => (
                            <tr key={order._id}>
                                <td>
                                    {order.items.map((item) => (
                                        <div key={item.article?._id || item._id}>
                                            {item.article?.nom || "Unknown Article"} (Qty: {item.quantity})
                                        </div>
                                    ))}
                                </td>
                                <td>{order.totalPrice.toFixed(2)} TND</td>
                                <td>{order.totalPoints}</td>
                                <td>{order.pointsUsed || 0}</td>
                                <td>{order.paymentMethod || (order.paidWithPoints ? "Points" : "Argent")}</td>
                                <td>{order.deliveryOption}</td>
                                <td>{new Date(order.deliveryDate).toLocaleDateString()}</td>
                                <td>
                                    <div className="dropdown">
                                        <button
                                            className="dropdown-toggle"
                                            onClick={() => toggleDropdown(order._id)}
                                        >
                                            Name: {order.userInfo.firstName} {order.userInfo.lastName}
                                            {isDropdownOpen[order._id] ? (
                                                <ChevronUp size={18} />
                                            ) : (
                                                <ChevronDown size={18} />
                                            )}
                                        </button>
                                        {isDropdownOpen[order._id] && (
                                            <div className="dropdown-content">
                                                <div>Email: {order.userInfo.email}</div>
                                                <div>Phone: {order.userInfo.phone}</div>
                                                <div>Location1: {order.userInfo.location1}</div>
                                                <div>Location2: {order.userInfo.location2}</div>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className={`status-${order.status}`}>
                                    {order.status}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        {order.status === "pending" && (
                                            <>
                                                <button
                                                    className="submit-btn"
                                                    onClick={() => setShowConfirmDialog(order._id)}
                                                >
                                                    <CheckCircle size={18} /> Confirm
                                                </button>
                                                <button
                                                    className="delete-btn delete-order-btn"
                                                    onClick={() => setShowDeleteDialog(order._id)}
                                                >
                                                    <Trash2 size={18} /> Delete
                                                </button>
                                            </>
                                        )}
                                        {order.status !== "pending" && (
                                            <span>
                                                {order.status === "confirmed" ? (
                                                    <CheckCircle size={18} />
                                                ) : (
                                                    <XCircle size={18} />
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
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Etes-vous sur de confirmer cette commande ?</p>
                        <div className="dialog-buttons">
                            <button
                                className="submit-btn"
                                onClick={() => confirmOrder(showConfirmDialog)}
                            >
                                Confirmer
                            </button>
                            <button
                                className="cancel-btn"
                                onClick={() => setShowConfirmDialog(null)}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteDialog && (
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Etes-vous sur de supprimer cette commande ?</p>
                        <div className="dialog-buttons">
                            <button
                                className="delete-btn"
                                onClick={() => deleteOrder(showDeleteDialog)}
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

            <div className="pagination">
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index + 1}
                        onClick={() => paginate(index + 1)}
                        className={currentPage === index + 1 ? "active" : ""}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>

            <ToastContainer />
        </div>
    );
};

export default OrdersManagement;*/
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./OrdersManagement.css";
import { Package, CheckCircle, XCircle, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const OrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDropdownOpen, setIsDropdownOpen] = useState({});
    const [showConfirmDialog, setShowConfirmDialog] = useState(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(null);
    const rowsPerPage = 5;
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/shop",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch shop orders:", error);
                setError(error.response?.data?.message || "Failed to load shop orders.");
            }
        };
        fetchOrders();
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
            console.error("Error confirming shop order:", error);
            setError(error.response?.data?.message || "Failed to confirm shop order.");
            toast.error("Failed to confirm shop order.");
        }
        setShowConfirmDialog(null);
    };

    const deleteOrder = async (id) => {
        try {
            // Replace with actual delete request when ready
            // await axios.delete(`http://localhost:5001/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            setOrders((prevOrders) => prevOrders.filter((order) => order._id !== id));
            toast.success("Order deleted successfully!");
        } catch (error) {
            toast.error("Failed to delete order.");
        }
        setShowDeleteDialog(null);
    };

    const toggleDropdown = (orderId) => {
        setIsDropdownOpen((prev) => ({
            ...prev,
            [orderId]: !prev[orderId],
        }));
    };

    // Pagination logic
    const indexOfLastOrder = currentPage * rowsPerPage;
    const indexOfFirstOrder = indexOfLastOrder - rowsPerPage;
    const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
    const totalPages = Math.ceil(orders.length / rowsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="orders-container">
            <ToastContainer position="top-right" autoClose={2500} />
            <div className="orders-header">
                <h2>
                    <Package className="header-icon" /> Gestion des Commandes Shop
                </h2>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="table-wrapper">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Produits</th>
                            <th>Prix total</th>
                            <th>Total des points</th>
                            <th>Points utilisés</th>
                            <th>Méthode de paiement</th>
                            <th>Options de livraison</th>
                            <th>Date de livraison</th>
                            <th>Informations d'utilisateur</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentOrders.map((order) => (
                            <tr key={order._id}>
                                <td>
                                    {order.items.map((item) => (
                                        <div key={item.article?._id || item._id}>
                                            {item.article?.nom || "Unknown Article"} (Qty: {item.quantity})
                                        </div>
                                    ))}
                                </td>
                                <td>{(order.totalPrice || 0).toFixed(2)} TND</td>
                                <td>{order.totalPoints || 0}</td>
                                <td>{order.pointsUsed || 0}</td>
                                <td>{order.paymentMethod || (order.paidWithPoints ? "Points" : "Argent")}</td>
                                <td>{order.deliveryOption}</td>
                                <td>{new Date(order.deliveryDate).toLocaleDateString()}</td>
                                <td>
                                    <div className="dropdown">
                                        <button
                                            className="dropdown-toggle"
                                            onClick={() => toggleDropdown(order._id)}
                                        >
                                            Name: {order.userInfo.name}
                                            {isDropdownOpen[order._id] ? (
                                                <ChevronUp size={18} />
                                            ) : (
                                                <ChevronDown size={18} />
                                            )}
                                        </button>
                                        {isDropdownOpen[order._id] && (
                                            <div className="dropdown-content">
                                                <div>Email: {order.userInfo.email}</div>
                                                <div>Phone: {order.userInfo.number}</div>
                                                <div>Location: {order.userInfo.location}</div>
                                                <div>Location2: {order.userInfo.location2}</div>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className={`status-${order.status}`}>
                                    {order.status}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        {order.status === "pending" && (
                                            <>
                                                <button
                                                    className="submit-btn"
                                                    onClick={() => setShowConfirmDialog(order._id)}
                                                >
                                                    <CheckCircle size={18} /> Confirm
                                                </button>
                                                <button
                                                    className="delete-btn delete-order-btn"
                                                    onClick={() => setShowDeleteDialog(order._id)}
                                                >
                                                    <Trash2 size={18} /> Delete
                                                </button>
                                            </>
                                        )}
                                        {order.status !== "pending" && (
                                            <span>
                                                {order.status === "confirmed" ? (
                                                    <CheckCircle size={18} />
                                                ) : (
                                                    <XCircle size={18} />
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
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Etes-vous sur de confirmer cette commande ?</p>
                        <div className="dialog-buttons">
                            <button
                                className="submit-btn"
                                onClick={() => confirmOrder(showConfirmDialog)}
                            >
                                Confirmer
                            </button>
                            <button
                                className="cancel-btn"
                                onClick={() => setShowConfirmDialog(null)}
                            >
                                Annuler
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteDialog && (
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Etes-vous sur de supprimer cette commande ?</p>
                        <div className="dialog-buttons">
                            <button
                                className="delete-btn"
                                onClick={() => deleteOrder(showDeleteDialog)}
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

            <div className="pagination">
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index + 1}
                        onClick={() => paginate(index + 1)}
                        className={currentPage === index + 1 ? "active" : ""}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>

            <ToastContainer />
        </div>
    );
};

export default OrdersManagement;