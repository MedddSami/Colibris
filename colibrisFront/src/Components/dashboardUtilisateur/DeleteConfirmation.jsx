import React, { useState } from 'react';
import './UserInfo.css';

const DeleteConfirmation = ({ isOpen, onClose, onConfirm }) => {
    const [isDeleted, setIsDeleted] = useState(false);

    const handleConfirm = async () => {
        await onConfirm();
        setIsDeleted(true);
    };

    if (!isOpen) return null;

    return (
        <div className="userinfo-modal-overlay">
            {isDeleted ? (
                <div className="userinfo-modal">
                    <h3>Compte Supprimé</h3>
                    <p>Votre compte a été supprimé avec succès.</p>
                    <div className="userinfo-modal-actions">
                        <button
                            onClick={() => (window.location.href = 'http://localhost:3000')}
                            className="userinfo-save-btn"
                        >
                            Retour à l'accueil
                        </button>
                    </div>
                </div>
            ) : (
                <div className="userinfo-modal">
                    <h3>Confirmer la suppression</h3>
                    <p>Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.</p>
                    <div className="userinfo-modal-actions">
                        <button
                            onClick={onClose}
                            className="userinfo-cancel-btn"
                            style={{ minWidth: '120px' }}
                        >
                            Annuler
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="userinfo-save-btn"
                            style={{ minWidth: '120px' }}
                        >
                            Supprimer
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeleteConfirmation;