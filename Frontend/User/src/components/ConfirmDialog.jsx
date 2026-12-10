import React from "react";
import { AlertTriangle, X } from "lucide-react";
import "./ConfirmDialog.css";

const ConfirmDialog = ({
  isOpen,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="gs-confirm-backdrop" role="dialog" aria-modal="true">
      <div className="gs-confirm-modal">
        <button
          type="button"
          className="gs-confirm-close"
          onClick={onCancel}
          aria-label="Close dialog"
        >
          <X size={18} />
        </button>

        <div className={`gs-confirm-icon ${variant}`}>
          <AlertTriangle size={24} />
        </div>

        <h3>{title}</h3>
        <p>{message}</p>

        <div className="gs-confirm-actions">
          <button
            type="button"
            className="gs-confirm-cancel"
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`gs-confirm-submit ${variant}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
