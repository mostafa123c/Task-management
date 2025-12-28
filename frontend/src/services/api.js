import axios from "axios";
import { API_BASE_URL } from "../config/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || "";
      const isAuthEndpoint =
        url.includes("/login") || url.includes("/register");

      if (!isAuthEndpoint) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  register: (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("password", data.password);
    return api.post("/register", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  login: (credentials) => {
    const formData = new FormData();
    formData.append("email", credentials.email);
    formData.append("password", credentials.password);
    return api.post("/login", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  logout: () => api.post("/logout"),
  me: () => api.get("/me"),
};

// Tasks API endpoints
export const tasksAPI = {
  getAll: (page = 1, perPage = 15) =>
    api.get(`/tasks?page=${page}&per_page=${perPage}`),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export default api;
