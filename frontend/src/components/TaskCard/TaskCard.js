import { useState, useRef, useEffect } from "react";
import {
  HiOutlineTrash,
  HiOutlinePencil,
  HiOutlineClock,
  HiOutlineChevronDown,
} from "react-icons/hi2";
import "./TaskCard.css";

const statusConfig = {
  pending: { label: "Pending", color: "pending" },
  in_progress: { label: "In Progress", color: "in_progress" },
  done: { label: "Done", color: "done" },
};

const TaskCard = ({ task, onStatusChange, onDelete, onEdit }) => {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowStatusMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleStatusSelect = (status) => {
    if (status !== task.status) {
      onStatusChange(task.id, status);
    }
    setShowStatusMenu(false);
  };

  return (
    <div className="task-card">
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-actions">
          <button
            className="action-btn"
            onClick={() => onEdit(task)}
            title="Edit task"
          >
            <HiOutlinePencil />
          </button>
          <button
            className="action-btn delete"
            onClick={() => onDelete(task)}
            title="Delete task"
          >
            <HiOutlineTrash />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-footer">
        <div className="task-meta">
          <span className="task-date">
            <HiOutlineClock />
            {formatDate(task.created_at)}
          </span>
        </div>

        <div className="status-dropdown" ref={dropdownRef}>
          <button
            className={`status-badge ${statusConfig[task.status].color}`}
            onClick={() => setShowStatusMenu(!showStatusMenu)}
          >
            <span className={`status-dot ${statusConfig[task.status].color}`} />
            {statusConfig[task.status].label}
            <HiOutlineChevronDown style={{ fontSize: 12 }} />
          </button>

          {showStatusMenu && (
            <div className="status-menu">
              {Object.entries(statusConfig).map(([value, config]) => (
                <button
                  key={value}
                  className={`status-option ${config.color}`}
                  onClick={() => handleStatusSelect(value)}
                >
                  <span className={`status-dot ${config.color}`} />
                  {config.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
