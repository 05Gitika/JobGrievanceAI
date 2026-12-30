const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Verifies the JWT and attaches the user to req.user
const authenticate = async (req, res, next) => {
    try {
        const header = req.headers.authorization || "";
        const [scheme, token] = header.split(" ");

        if (scheme !== "Bearer" || !token) {
            return res.status(401).json({ error: "Authentication required." });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Load user from DB so role changes / deleted users take effect immediately
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ error: "User no longer exists." });
        }

        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
};

// Allows only the listed roles, e.g. authorize("hr")
const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            error: "You do not have permission to perform this action."
        });
    }
    next();
};

module.exports = { authenticate, authorize };