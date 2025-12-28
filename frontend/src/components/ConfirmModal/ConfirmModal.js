import { HiOutlineExclamationTriangle, HiOutlineXMark } from "react-icons/hi2";
import "./ConfirmModal.css";

const ConfirmModal = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  loading,
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  return (
    <div className="confirm-backdrop" onClick={handleBackdropClick}>
      <div className="confirm-container">
        <button className="confirm-close" onClick={onCancel}>
          <HiOutlineXMark />
        </button>

        <div className="confirm-icon">
          <HiOutlineExclamationTriangle />
        </div>

        <h3 className="confirm-title">{title}</h3>
        <p className="confirm-message">{message}</p>

        <div className="confirm-actions">
          <button
            className="confirm-cancel"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="confirm-delete"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
