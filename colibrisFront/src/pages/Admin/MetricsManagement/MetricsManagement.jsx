import React, { useState, useEffect } from 'react';
import {
    Users,
    Calendar,
    Package,
    CreditCard,
    Heart,
    Award
} from "lucide-react";
import axios from 'axios';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import '../admin.css';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const MetricsManagement = () => {
    const [metrics, setMetrics] = useState({
        totalUsers: 0,
        totalReservations: 0,
        totalCollections: 0,
        shopRevenue: 0,
        donatedPoints: 0,
        totalActions: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const token = localStorage.getItem('authToken');
                console.log('Fetching metrics with token:', token ? 'Token present' : 'No token found');
                if (!token) {
                    throw new Error('No authentication token found in localStorage');
                }
                console.log('Making request to /metrics');
                const response = await axios.get('http://localhost:5001/metrics/metrics', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                console.log('Metrics response:', response.data);
                setMetrics(response.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching metrics:', {
                    message: err.message,
                    response: err.response ? {
                        status: err.response.status,
                        data: err.response.data,
                        headers: err.response.headers
                    } : 'No response received',
                    request: err.request ? 'Request made but no response' : 'No request made'
                });
                setError(err.response?.data?.message || err.message || 'Failed to fetch metrics');
                setLoading(false);
            }
        };

        fetchMetrics();
    }, []);

    const metricCards = [
        { label: 'Utilisateurs Totaux', value: metrics.totalUsers, icon: <Users /> },
        { label: 'Réservations Totales', value: metrics.totalReservations, icon: <Calendar /> },
        { label: 'Collectes Totales', value: metrics.totalCollections, icon: <Package /> },
        { label: 'Revenus Boutique', value: `${metrics.shopRevenue.toFixed(2)}€`, icon: <CreditCard /> },
        { label: 'Points Donnés', value: metrics.donatedPoints, icon: <Heart /> },
        { label: 'Actions Totales', value: metrics.totalActions, icon: <Award /> }
    ];

    if (loading) return <div>Chargement des métriques...</div>;
    if (error) return <div>Erreur: {error}</div>;

    return (
        <div className="management-section">
            <h2>Métriques Clés</h2>
            <div className="metrics-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px',
                marginTop: '20px'
            }}>
                {metricCards.map((metric, index) => (
                    <div key={index} style={{
                        background: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '15px'
                    }}>
                        <div style={{ color: '#06b53a' }}>{metric.icon}</div>
                        <div>
                            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>{metric.label}</h3>
                            <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>{metric.value}</p>
                        </div>
                    </div>
                ))}
            </div>
            <h2 style={{ marginTop: '40px' }}>Visualisations des Métriques</h2>
            <div className="charts-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
                marginTop: '20px'
            }}>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Utilisateurs, Réservations, Collectes</h3>
                    <Bar
                        data={{
                            labels: ["Utilisateurs", "Réservations", "Collectes"],
                            datasets: [{
                                label: "Nombre",
                                data: [metrics.totalUsers, metrics.totalReservations, metrics.totalCollections],
                                backgroundColor: ["#06b53a", "#4CAF50", "#81C784"],
                                borderColor: ["#04932e", "#388E3C", "#4CAF50"],
                                borderWidth: 1
                            }]
                        }}
                        options={{
                            scales: {
                                y: {
                                    beginAtZero: true
                                }
                            },
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }}
                    />
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Revenus vs Points</h3>
                    <Pie
                        data={{
                            labels: ["Revenus Boutique", "Points Donnés"],
                            datasets: [{
                                data: [metrics.shopRevenue, metrics.donatedPoints],
                                backgroundColor: ["#06b53a", "#E6FFF7"],
                                borderColor: ["#04932e", "#B0BEC5"],
                                borderWidth: 1
                            }]
                        }}
                        options={{
                            plugins: {
                                legend: {
                                    position: "bottom"
                                }
                            }
                        }}
                    />
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Aperçu des Métriques</h3>
                    <Line
                        data={{
                            labels: ["Utilisateurs", "Réservations", "Collectes", "Revenus", "Points", "Actions"],
                            datasets: [{
                                label: "Métriques",
                                data: [metrics.totalUsers, metrics.totalReservations, metrics.totalCollections, metrics.shopRevenue / 100, metrics.donatedPoints / 100, metrics.totalActions],
                                borderColor: "#06b53a",
                                backgroundColor: "rgba(6, 181, 58, 0.2)",
                                fill: true,
                                tension: 0.4
                            }]
                        }}
                        options={{
                            scales: {
                                y: {
                                    beginAtZero: true
                                }
                            },
                            plugins: {
                                legend: {
                                    display: false
                                }
                            }
                        }}
                    />
                </div>
                <div style={{ background: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                    <h3 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Répartition des Actions</h3>
                    <Doughnut
                        data={{
                            labels: ["Actions Totales", "Restantes"],
                            datasets: [{
                                data: [metrics.totalActions, Math.max(100 - metrics.totalActions, 0)],
                                backgroundColor: ["#06b53a", "#E0E0E0"],
                                borderColor: ["#04932e", "#B0BEC5"],
                                borderWidth: 1
                            }]
                        }}
                        options={{
                            plugins: {
                                legend: {
                                    position: "bottom"
                                }
                            }
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default MetricsManagement;