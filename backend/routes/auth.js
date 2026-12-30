const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

const signToken = (user) =>
    jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

// POST /api/auth/register  -> public signup, ALWAYS creates an "employee"
// (HR accounts are created with scripts/createHr.js so nobody can self-assign HR)
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) ||
            typeof password !== "string" || password.length < 8
        ) {
            return res.status(400).json({
                error: "Provide a name, a valid email and a password of at least 8 characters."
            });
        }

        const exists = await User.findOne({ email: email.toLowerCase().trim() });
        if (exists) {
            return res.status(409).json({ error: "Email already registered." });
        }

        const user = await User.create({
            name: name.trim(),
            email,
            password,
            role: "employee"
        });

        return res.status(201).json({
            message: "Registered successfully",
            token: signToken(user),
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({ error: "Unable to register." });
    }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        // Same message for "no user" and "wrong password"
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        return res.status(200).json({
            message: "Login successful",
            token: signToken(user),
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ error: "Unable to log in." });
    }
});

// GET /api/auth/me  -> current user
router.get("/me", authenticate, (req, res) => {
    return res.status(200).json({ user: publicUser(req.user) });
});

module.exports = router;