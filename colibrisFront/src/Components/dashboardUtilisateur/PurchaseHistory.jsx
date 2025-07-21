import React from 'react';
import './PurchaseHistory.css';

const PurchaseHistory = ({ user }) => {
    const refillShopPurchases = [
        { id: 1, date: "10 Juin 2023", items: "2x Recharge savon", amount: "€24.00", points: 50 },
        { id: 2, date: "25 Mai 2023", items: "1x Recharge shampoing", amount: "€15.00", points: 30 }
    ];

    const normalShopPurchases = [
        { id: 1, date: "5 Juillet 2023", items: "1x Panier découverte", amount: "€45.00", points: 90 },
        { id: 2, date: "12 Juin 2023", items: "1x Coffret cadeau", amount: "€32.00", points: 65 }
    ];

    return (
        <div className="purchase-history">
            <div className="points-display">
                <h2>Mes points: <span>{user.points}</span></h2>
            </div>

            <div className="purchase-sections">
                <div className="purchase-section">
                    <h3>Refill Shop</h3>
                    {refillShopPurchases.length === 0 ? (
                        <p className="no-purchases">Aucun achat</p>
                    ) : (
                        <ul className="purchase-list">
                            {refillShopPurchases.map(purchase => (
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
                            {normalShopPurchases.map(purchase => (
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