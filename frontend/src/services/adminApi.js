import axios from "axios";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin`,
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