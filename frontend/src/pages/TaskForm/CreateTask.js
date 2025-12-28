import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { tasksAPI } from "../../services/api";
import { HiOutlineArrowLeft, HiOutlinePlus } from "react-icons/hi2";
import toast from "react-hot-toast";
import "./TaskForm.css";

const CreateTask = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      await tasksAPI.create(formData);
      toast.success("Task created successfully!");
      navigate("/");
    } catch (error) {
      const errorData = error.response?.data;
      if (errorData?.errors) {
        setErrors(errorData.errors);
      } else if (errorData?.message) {
        toast.error(errorData.message);
      } else {
        toast.error("Failed to create task");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form-page">
      <div className="container">
        <div className="task-form-container">
          <div className="task-form-header">
            <Link to="/" className="back-link">
              <HiOutlineArrowLeft />
              Back to tasks
            </Link>
            <h1>Create New Task</h1>
          </div>

          <form onSubmit={handleSubmit} className="task-form">
            <div className="form-group">
              <label htmlFor="title">
                Title <span>*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="What needs to be done?"
                required
              />
              {errors.title && (
                <span className="error-text">{errors.title[0]}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="description">
                Description <span>(optional)</span>
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add more details about this task..."
              />
              {errors.description && (
                <span className="error-text">{errors.description[0]}</span>
              )}
            </div>

            <div className="form-actions">
              <Link to="/" className="cancel-btn">
                Cancel
              </Link>
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <span className="loading-spinner" />
                ) : (
                  <>
                    <HiOutlinePlus />
                    Create Task
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTask;
