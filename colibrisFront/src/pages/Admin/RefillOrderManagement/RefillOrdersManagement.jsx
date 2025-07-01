/*import React, { useState, useEffect } from "react";
import axios from "axios";
import "./RefillOrdersManagement.css";
import { Package, CheckCircle, XCircle } from "lucide-react";

const RefillOrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchRefillOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/refill",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch refill orders:", error);
                setError(error.response?.data?.message || "Failed to load refill orders.");
            }
        };
        fetchRefillOrders();
    }, [token]);

    const confirmOrder = async (id) => {
        try {
            const response = await axios.patch(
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
            alert("Refill order confirmed successfully!");
        } catch (error) {
            console.error("Error confirming refill order:", error);
            setError(error.response?.data?.message || "Failed to confirm refill order.");
        }
    };

    return (
        <div className="refill-orders-container">
            <div className="refill-orders-header">
                <h2>
                    <Package className="header-icon" /> Gestion des Commandes Refill
                </h2>
            </div>

            {error && <p className="error-message">{error}</p>}

            <table className="refill-orders-table">
                <thead>
                    <tr>
                        <th>Items</th>
                        <th>Total Price</th>
                        <th>Total Points</th>
                        <th>Payé avec points</th>
                        <th>Delivery Option</th>
                        <th>Delivery Date</th>
                        <th>User Info</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map((order) => (
                        <tr key={order._id}>
                            <td>
                                {order.items.map((item) => (
                                    <div key={item.article._id}>
                                        {item.article.nom} (Qty: {item.quantity}, Volume: {item.volume || "N/A"})
                                    </div>
                                ))}
                            </td>
                            <td>{order.totalPrice.toFixed(2)} TND</td>
                            <td>{order.totalPoints}</td>
                            <td>{order.paidWithPoints ? "Oui" : "Non"}</td>
                            <td>{order.deliveryOption}</td>
                            <td>{new Date(order.deliveryDate).toLocaleDateString()}</td>
                            <td>
                                <div>Name: {order.userInfo.firstName} {order.userInfo.lastName}</div>
                                <div>Email: {order.userInfo.email}</div>
                                <div>Phone: {order.userInfo.phone}</div>
                                <div>Location1: {order.userInfo.location1}</div>
                                <div>Location2: {order.userInfo.location2}</div>
                            </td>
                            <td className={`status-${order.status}`}>
                                {order.status}
                            </td>
                            <td>
                                {order.status === "pending" && (
                                    <button
                                        className="submit-btn"
                                        onClick={() => confirmOrder(order._id)}
                                    >
                                        <CheckCircle size={18} /> Confirm
                                    </button>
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
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default RefillOrdersManagement;*/

/*import React, { useState, useEffect } from "react";
import axios from "axios";
import "./RefillOrdersManagement.css";
import {
    Package,
    CheckCircle,
    XCircle,
    ShoppingCart,
    DollarSign,
    Award,
    CreditCard,
    Truck,
    Calendar,
    User,
    Tag,
} from "lucide-react";

const RefillOrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchRefillOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/refill",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch refill orders:", error);
                setError(error.response?.data?.message || "Failed to load refill orders.");
            }
        };
        fetchRefillOrders();
    }, [token]);

    const confirmOrder = async (id) => {
        try {
            const response = await axios.patch(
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
            alert("Refill order confirmed successfully!");
        } catch (error) {
            console.error("Error confirming refill order:", error);
            setError(error.response?.data?.message || "Failed to confirm refill order.");
        }
    };

    return (
        <div className="refill-orders-container">
            <div className="refill-orders-header">
                <h2>
                    <Package className="header-icon" /> Gestion des Commandes Refill
                </h2>
            </div>

            {error && <p className="error-message">{error}</p>}

            <table className="refill-orders-table">
                <thead>
                    <tr>
                        <th>
                            <ShoppingCart className="header-icon-th" /> Items
                        </th>
                        <th>
                            <DollarSign className="header-icon-th" /> Total Price
                        </th>
                        <th>
                            <Award className="header-icon-th" /> Total Points
                        </th>
                        <th>
                            <CreditCard className="header-icon-th" /> Payé avec points
                        </th>
                        <th>
                            <Truck className="header-icon-th" /> Delivery Option
                        </th>
                        <th>
                            <Calendar className="header-icon-th" /> Delivery Date
                        </th>
                        <th>
                            <User className="header-icon-th" /> User Info
                        </th>
                        <th>
                            <Tag className="header-icon-th" /> Status
                        </th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map((order) => (
                        <tr key={order._id}>
                            <td>
                                {order.items.map((item) => (
                                    <div key={item.article._id}>
                                        {item.article.nom} (Qty: {item.quantity}, Volume: {item.volume || "N/A"})
                                    </div>
                                ))}
                            </td>
                            <td>{order.totalPrice.toFixed(2)} TND</td>
                            <td>{order.totalPoints}</td>
                            <td>{order.paidWithPoints ? "Oui" : "Non"}</td>
                            <td>{order.deliveryOption}</td>
                            <td>{new Date(order.deliveryDate).toLocaleDateString()}</td>
                            <td>
                                <div>Name: {order.userInfo.firstName} {order.userInfo.lastName}</div>
                                <div>Email: {order.userInfo.email}</div>
                                <div>Phone: {order.userInfo.phone}</div>
                                <div>Location1: {order.userInfo.location1}</div>
                                <div>Location2: {order.userInfo.location2}</div>
                            </td>
                            <td className={`status-${order.status}`}>
                                {order.status}
                            </td>
                            <td>
                                {order.status === "pending" ? (
                                    <button
                                        className="submit-btn"
                                        onClick={() => confirmOrder(order._id)}
                                    >
                                        <CheckCircle size={16} /> Confirm
                                    </button>
                                ) : (
                                    <span className="status-icon">
                                        {order.status === "confirmed" ? (
                                            <CheckCircle size={16} />
                                        ) : (
                                            <XCircle size={16} />
                                        )}
                                    </span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default RefillOrdersManagement;*/
import React, { useState, useEffect } from "react";
import axios from "axios";
import "../OrdersManagement.css";
import { Package, CheckCircle, XCircle, ChevronDown, ChevronUp, Trash2 } from "lucide-react";

const RefillOrdersManagement = () => {
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isDropdownOpen, setIsDropdownOpen] = useState({});
    const [showConfirmDialog, setShowConfirmDialog] = useState(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(null);
    const rowsPerPage = 5;
    const token = localStorage.getItem("authToken");

    useEffect(() => {
        const fetchRefillOrders = async () => {
            try {
                const response = await axios.get(
                    "http://localhost:5001/orders/admin/refill",
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                setOrders(response.data);
                setError(null);
            } catch (error) {
                console.error("Failed to fetch refill orders:", error);
                setError(error.response?.data?.message || "Failed to load refill orders.");
            }
        };
        fetchRefillOrders();
    }, [token]);

    const confirmOrder = async (id) => {
        try {
            const response = await axios.patch(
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
            alert("Refill order confirmed successfully!");
        } catch (error) {
            console.error("Error confirming refill order:", error);
            setError(error.response?.data?.message || "Failed to confirm refill order.");
        }
        setShowConfirmDialog(null);
    };

    const deleteOrder = async (id) => {
        console.log(`Delete refill order with ID: ${id}`);
        alert("Delete functionality not yet implemented!");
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
            <div className="orders-header">
                <h2>
                    <Package className="header-icon" /> Gestion des Commandes Refill
                </h2>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="table-wrapper">
                <table className="orders-table">
                    <thead>
                        <tr>
                            <th>Items</th>
                            <th>Total Price</th>
                            <th>Total Points</th>
                            <th>Payé avec points</th>
                            <th>Delivery Option</th>
                            <th>Delivery Date</th>
                            <th>User Info</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentOrders.map((order) => (
                            <tr key={order._id}>
                                <td>
                                    {order.items.map((item) => (
                                        <div key={item.article?._id || item._id}>
                                            {item.article?.nom || "Unknown Article"} (Qty: {item.quantity}, Volume: {item.volume || "N/A"})
                                        </div>
                                    ))}
                                </td>
                                <td>{order.totalPrice.toFixed(2)} TND</td>
                                <td>{order.totalPoints}</td>
                                <td>{order.paidWithPoints ? "Oui" : "Non"}</td>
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
                                                    className="delete-btn"
                                                    onClick={() => setShowDeleteDialog(order._id)}
                                                >
                                                    <Trash2 size={18} /> Delete
                                                </button>
                                            </>
                                        )}
                                        {order.status !== "pending" && (
                                            <span className="status-icon">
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
                        <p>Are you sure you want to confirm this order?</p>
                        <div className="dialog-buttons">
                            <button
                                className="submit-btn"
                                onClick={() => confirmOrder(showConfirmDialog)}
                            >
                                Yes, Confirm
                            </button>
                            <button
                                className="cancel-btn"
                                onClick={() => setShowConfirmDialog(null)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDeleteDialog && (
                <div className="confirmation-dialog">
                    <div className="dialog-content">
                        <p>Are you sure you want to delete this order?</p>
                        <div className="dialog-buttons">
                            <button
                                className="delete-btn"
                                onClick={() => deleteOrder(showDeleteDialog)}
                            >
                                Yes, Delete
                            </button>
                            <button
                                className="cancel-btn"
                                onClick={() => setShowDeleteDialog(null)}
                            >
                                Cancel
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
        </div>
    );
};

export default RefillOrdersManagement;