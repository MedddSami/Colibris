import React, { useState, useEffect } from 'react';
import axios from 'axios';
import moment from 'moment';
import 'moment/locale/fr';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './PackPurchaseHistory.css';

const PackPurchaseHistory = ({ user }) => {
    const [packPurchases, setPackPurchases] = useState([]);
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
        new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 }).format(
            isNaN(value) ? 0 : value
        );

    useEffect(() => {
        const fetchPackPurchases = async () => {
            try {
                if (!token) {
                    throw new Error('Veuillez vous connecter pour voir vos achats de packs');
                }

                const response = await axios.get('http://localhost:5001/packs/purchased-packs', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                console.log('API Response:', response.data);

                const purchases = response.data.purchasedPacks
                    .filter((pack) => pack.status === 'granted')
                    .map((pack) => ({
                        id: pack.packId._id,
                        date: pack.purchaseDate
                            ? moment(pack.purchaseDate).format('DD MMMM YYYY')
                            : 'N/A',
                        name: pack.packId?.name || 'Pack inconnu',
                        amount: formatCurrency(pack.packId?.price || 0),
                        points: formatNumber(pack.packId?.points || 0),
                        collections: formatNumber(pack.packId?.collecteNumber || 0),
                        accessUntil: pack.accessUntil
                            ? moment(pack.accessUntil).format('DD MMMM YYYY')
                            : 'N/A',
                    }));

                setPackPurchases(purchases);
                setError(null);
            } catch (err) {
                console.error('Error fetching pack purchases:', err);
                setError(err.response?.data?.message || 'Erreur lors du chargement des achats de packs');
                toast.error(err.response?.data?.message || 'Erreur lors du chargement des achats de packs');
            } finally {
                setLoading(false);
            }
        };

        fetchPackPurchases();
    }, [token]);

    if (loading) return <p>Chargement des achats de packs...</p>;
    if (error && packPurchases.length === 0)
        return <p className="pack-error-message">{error}</p>;

    return (
        <div className="pack-purchase-container">
            <ToastContainer position="top-right" autoClose={3000} />
            <div className="pack-points-display">
                <h2>Mes points: <span>{formatNumber(user.points)}</span></h2>
            </div>

            <div className="pack-purchase-sections">
                <div className="pack-purchase-section">
                    <h3>Achats de packs</h3>
                    {packPurchases.length === 0 ? (
                        <p className="pack-no-purchases">Aucun achat de packs</p>
                    ) : (
                        <ul className="pack-purchase-list">
                            {packPurchases.map((purchase) => (
                                <li key={purchase.id} className="pack-purchase-item">
                                    <div className="pack-purchase-date">{purchase.date}</div>
                                    <div className="pack-purchase-details">
                                        <div className="pack-purchase-name">{purchase.name}</div>
                                        <div className="pack-purchase-amount">{purchase.amount}</div>
                                        <div className="pack-purchase-points">+{purchase.points} pts</div>
                                        <div className="pack-purchase-collections">{purchase.collections} collectes</div>
                                        <div className="pack-purchase-access-until">Accès jusqu'au: {purchase.accessUntil}</div>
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

export default PackPurchaseHistory;