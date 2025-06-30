import React, { useState, useEffect } from "react";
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

export default RefillOrdersManagement;