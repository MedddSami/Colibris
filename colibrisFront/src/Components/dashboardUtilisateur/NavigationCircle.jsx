import React from 'react';
import './NavigationCircle.css';

const NavigationCircle = ({ icon, label, count, active, onClick }) => {
    return (
        <div
            className={`nav-circle ${active ? 'active' : ''}`}
            onClick={onClick}
        >
            <div className="circle-icon">
                {icon}
                {count && <span className="notification-badge">{count}</span>}
            </div>
            <span className="circle-label">{label}</span>
        </div>
    );
};

export default NavigationCircle;