export const API_BASE =
    import.meta.env.VITE_APP_ENDPOINT || "http://localhost:5000/api";

export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, "");
