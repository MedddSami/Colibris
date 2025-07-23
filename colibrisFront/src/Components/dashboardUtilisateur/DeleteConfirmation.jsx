import React from 'react';
import './UserInfo.css';

const DeleteConfirmation = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal">
                <h3>Confirmer la suppression</h3>
                <p>Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.</p>
                <div className="modal-actions">
                    <button onClick={onClose} className="cancel-btn">
                        Annuler
                    </button>
                    <button onClick={onConfirm} className="delete-btn">
                        Supprimer
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmation;