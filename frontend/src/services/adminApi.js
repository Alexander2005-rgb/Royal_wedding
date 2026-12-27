import axios from "axios";
import { API_BASE } from "../config/apiConfig";

const adminApi = axios.create({
    baseURL: `${API_BASE}/admin`,
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach the admin token to protected requests.
adminApi.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("adminToken");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Clear expired or invalid sessions.
adminApi.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            sessionStorage.removeItem("adminToken");
        }

        return Promise.reject(error);
    }
);

export default adminApi;