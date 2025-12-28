import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { tasksAPI } from "../../services/api";
import TaskCard from "../../components/TaskCard/TaskCard";
import EditTaskModal from "../../components/EditTaskModal/EditTaskModal";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import {
  HiOutlineArrowPath,
  HiOutlinePlusCircle,
  HiOutlineClipboardDocumentList,
} from "react-icons/hi2";
import toast from "react-hot-toast";
import "./Tasks.css";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [perPage, setPerPage] = useState(15);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchTasks = useCallback(
    async (
      pageNum = 1,
      isRefresh = false,
      isLoadMore = false,
      itemsPerPage = perPage
    ) => {
      try {
        if (isRefresh) setRefreshing(true);
        else if (isLoadMore) setLoadingMore(true);
        else setLoading(true);

        const response = await tasksAPI.getAll(pageNum, itemsPerPage);
        const data = response.data;

        if (data.success) {
          const newTasks = data.data.items || [];

          if (isLoadMore) {
            setTasks((prev) => [...prev, ...newTasks]);
          } else {
            setTasks(newTasks);
          }

          setHasMore(data.data.next_page_url !== null);
        }
        setError(null);
      } catch (err) {
        console.error("Error fetching tasks:", err);
        setError("Failed to load tasks");
        if (!isLoadMore) toast.error("Failed to load tasks");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [perPage]
  );

  useEffect(() => {
    fetchTasks(1, false, false, perPage);
  }, [perPage]);

  const handleRefresh = () => {
    setPage(1);
    fetchTasks(1, true, false, perPage);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchTasks(nextPage, false, true, perPage);
  };

  const handlePerPageChange = (e) => {
    const newPerPage = parseInt(e.target.value);
    setPerPage(newPerPage);
    setPage(1);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await tasksAPI.update(taskId, { status: newStatus });
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId ? { ...task, status: newStatus } : task
        )
      );
      toast.success("Task updated!");
    } catch (error) {
      console.error("Error updating task:", error);
      toast.error("Failed to update task");
    }
  };

  const handleDeleteClick = (task) => {
    setDeletingTask(task);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTask) return;

    setDeleteLoading(true);
    try {
      await tasksAPI.delete(deletingTask.id);
      setTasks((prev) => prev.filter((task) => task.id !== deletingTask.id));
      toast.success("Task deleted!");
      setDeletingTask(null);
    } catch (error) {
      console.error("Error deleting task:", error);
      toast.error("Failed to delete task");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeletingTask(null);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
  };

  const handleEditClose = () => {
    setEditingTask(null);
  };

  const handleTaskUpdate = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    return task.status === filter;
  });

  // Calculate stats
  const stats = {
    pending: tasks.filter((t) => t.status === "pending").length,
    inProgress: tasks.filter((t) => t.status === "in_progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  if (loading) {
    return (
      <div className="tasks-page">
        <div className="container">
          <div className="tasks-header">
            <div className="skeleton" style={{ width: 180, height: 32 }} />
          </div>
          <div className="tasks-list">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: 100 }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tasks-page">
      <div className="container">
        <div className="tasks-header">
          <div>
            <h1 className="tasks-title">My Tasks</h1>
            <div className="tasks-stats">
              <div className="stat-item">
                <span className="stat-count pending">{stats.pending}</span>
                Pending
              </div>
              <div className="stat-item">
                <span className="stat-count progress">{stats.inProgress}</span>
                In Progress
              </div>
              <div className="stat-item">
                <span className="stat-count done">{stats.done}</span>
                Done
              </div>
            </div>
          </div>
          <div className="header-controls">
            <div className="per-page-control">
              <label>Show:</label>
              <select value={perPage} onChange={handlePerPageChange}>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <button
              className={`refresh-btn ${refreshing ? "refreshing" : ""}`}
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh"
            >
              <HiOutlineArrowPath />
            </button>
          </div>
        </div>

        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All ({tasks.length})
          </button>
          <button
            className={`filter-tab ${filter === "pending" ? "active" : ""}`}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>
          <button
            className={`filter-tab ${filter === "in_progress" ? "active" : ""}`}
            onClick={() => setFilter("in_progress")}
          >
            In Progress
          </button>
          <button
            className={`filter-tab ${filter === "done" ? "active" : ""}`}
            onClick={() => setFilter("done")}
          >
            Done
          </button>
        </div>

        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => fetchTasks(1)}>Retry</button>
          </div>
        )}

        {filteredTasks.length === 0 && !error ? (
          <div className="empty-state">
            <HiOutlineClipboardDocumentList className="empty-icon" />
            <h2>
              {filter === "all"
                ? "No tasks yet"
                : `No ${filter.replace("_", " ")} tasks`}
            </h2>
            <p>
              {filter === "all"
                ? "Create your first task to get started"
                : "Tasks with this status will appear here"}
            </p>
            {filter === "all" && (
              <Link to="/tasks/create" className="add-btn">
                <HiOutlinePlusCircle />
                Create Task
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="tasks-list">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onDelete={handleDeleteClick}
                  onEdit={handleEdit}
                />
              ))}
            </div>

            {hasMore && filter === "all" && (
              <div className="load-more-container">
                <button
                  className="load-more-btn"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={handleEditClose}
          onUpdate={handleTaskUpdate}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        loading={deleteLoading}
      />
    </div>
  );
};

export default Tasks;
