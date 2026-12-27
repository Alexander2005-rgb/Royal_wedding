import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { LockKeyhole, LogIn, Eye, EyeOff, ArrowLeft } from "lucide-react";
import adminApi from "../services/adminApi";
import "./admin.css";

export default function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (event) => {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await adminApi.post("/login", {
                email,
                password,
            });

            sessionStorage.setItem("adminToken", response.data.token);
            if (response.data.user) {
                sessionStorage.setItem("adminUser", JSON.stringify(response.data.user));
            }
            navigate("/admin/dashboard", { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message || "Invalid login details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="admin-login-page">
            <motion.div
                className="admin-login-card"
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45 }}
            >
                <div className="admin-logo">
                    <LockKeyhole size={30} />
                </div>

                <p className="admin-eyebrow">ROYAL WEDDING</p>
                <h1>Login</h1>
                <p className="admin-subtitle">
                    Enter your login details to continue.
                </p>

                <form onSubmit={handleLogin}>
                    <label htmlFor="login-email">Email or Username</label>
                    <input
                        id="login-email"
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email or username"
                        autoComplete="username"
                        required
                    />

                    <label htmlFor="login-password">Password</label>
                    <div className="password-input-wrap">
                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                        />
                        <button
                            type="button"
                            className="password-toggle-btn"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                        </button>
                    </div>

                    {error && (
                        <p className="admin-error" role="alert">
                            {error}
                        </p>
                    )}

                    <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <LogIn size={18} />
                        {loading ? "Signing in..." : "Sign In"}
                    </motion.button>
                </form>

                <Link to="/" className="admin-back-link">
                    <ArrowLeft size={15} /> Back to Invitation
                </Link>
            </motion.div>
        </main>
    );
}
