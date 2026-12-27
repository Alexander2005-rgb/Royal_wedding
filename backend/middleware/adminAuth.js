const jwt = require("jsonwebtoken");

const ALLOWED_ROLES = ["admin", "bride", "groom"];

const adminAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication required",
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "royal_wedding_secret_fallback"
        );

        if (!ALLOWED_ROLES.includes(decoded.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
            });
        }

        req.admin = decoded;
        next();
    } catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
};

module.exports = adminAuth;
