import React from 'react';
import { Crown, ArrowRight, X } from 'lucide-react';

const PremiumModal = ({ isOpen, onClose, limitType }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-icon">
          <Crown size={48} />
        </div>
        <h2>Upgrade to Premium</h2>
        <p>
          {limitType === 'image' 
            ? "You've reached your daily limit of 10 image generations."
            : "You've reached your daily limit of 30 messages."} 
          <br/> Upgrade to Premium to unlock unlimited messaging, image generations, and access to advanced reasoning models like Claude 3 Pro.
        </p>

        <div className="modal-actions">
          <button className="modal-btn secondary" onClick={onClose}>
            Maybe Later
          </button>
          <button className="modal-btn primary" onClick={() => alert('Redirecting to payment gateway...')}>
            Upgrade Now <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;
