import React, { useState, useEffect } from 'react';
import axios from 'axios';
import moment from 'moment';
import 'moment/locale/fr';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './PurchaseHistory.css';

const PurchaseHistory = ({ user }) => {
    const [refillShopPurchases, setRefillShopPurchases] = useState([]);
    const [normalShopPurchases, setNormalShopPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const token = localStorage.getItem('authToken');

    moment.locale('fr');

    const formatCurrency = (value) =>
        new Intl.NumberFormat('fr-TN', {
            style: 'currency',
            currency: 'TND',
        }).format(isNaN(value) ? 0 : value);

    const formatNumber = (value) =>
        new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 2 }).format(
            isNaN(value) ? 0 : value
        );

    useEffect(() => {
        const fetchPurchases = async () => {
            try {
                if (!token) {
                    throw new Error('Veuillez vous connecter pour voir vos achats');
                }

                const [refillResponse, shopResponse] = await Promise.all([
                    axios.get('http://localhost:5001/orders/user/refill', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    axios.get('http://localhost:5001/orders/user/shop', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                const formatPurchases = (orders) =>
                    orders
                        .filter((order) => order.status === 'confirmed')
                        .map((order) => ({
                            id: order._id,
                            date: order.deliveryDate
                                ? moment(order.deliveryDate).format('DD MMMM YYYY')
                                : 'N/A',
                            items: order.items
                                .map((item) =>
                                    order.type === 'refill'
                                        ? `${item.article?.nom || 'Unknown Article'} (${item.volume || 'N/A'
                                        }) x ${item.quantity}`
                                        : `${item.article?.nom || 'Unknown Article'} x ${item.quantity
                                        }`
                                )
                                .join(', '),
                            amount: formatCurrency(order.totalPrice || 0),
                            points: formatNumber(order.totalPoints || 0),
                        }));

                setRefillShopPurchases(formatPurchases(refillResponse.data));
                setNormalShopPurchases(formatPurchases(shopResponse.data));
                setError(null);
            } catch (err) {
                console.error('Error fetching purchases:', err);
                setError(err.response?.data?.message || 'Erreur lors du chargement des achats');
                toast.error(err.response?.data?.message || 'Erreur lors du chargement des achats');
            } finally {
                setLoading(false);
            }
        };

        fetchPurchases();
    }, [token]);

    if (loading) return <p>Chargement des achats...</p>;
    if (error && refillShopPurchases.length === 0 && normalShopPurchases.length === 0)
        return <p className="error-message-refill">{error}</p>;

    return (
        <div className="purchase-history">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="points-display">
                <h2>Mes points: <span>{formatNumber(user.points)}</span></h2>
            </div>

            <div className="purchase-sections">
                <div className="purchase-section">
                    <h3>Refill Shop</h3>
                    {refillShopPurchases.length === 0 ? (
                        <p className="no-purchases">Aucun achat</p>
                    ) : (
                        <ul className="purchase-list">
                            {refillShopPurchases.map((purchase) => (
                                <li key={purchase.id} className="purchase-item">
                                    <div className="purchase-date">{purchase.date}</div>
                                    <div className="purchase-details">
                                        <div className="purchase-items">{purchase.items}</div>
                                        <div className="purchase-amount">{purchase.amount}</div>
                                        <div className="purchase-points">+{purchase.points} pts</div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="purchase-section">
                    <h3>Boutique normale</h3>
                    {normalShopPurchases.length === 0 ? (
                        <p className="no-purchases">Aucun achat</p>
                    ) : (
                        <ul className="purchase-list">
                            {normalShopPurchases.map((purchase) => (
                                <li key={purchase.id} className="purchase-item">
                                    <div className="purchase-date">{purchase.date}</div>
                                    <div className="purchase-details">
                                        <div className="purchase-items">{purchase.items}</div>
                                        <div className="purchase-amount">{purchase.amount}</div>
                                        <div className="purchase-points">+{purchase.points} pts</div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PurchaseHistory;