const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const Grievance = require("./models/grievance");
const authRoutes = require("./routes/auth");
const { authenticate, authorize } = require("./middleware/auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health-check route (public)
app.get("/", (req, res) => {
    res.json({
        message: "JobGrievanceAI Backend is running!"
    });
});

// Auth routes: /api/auth/register, /api/auth/login, /api/auth/me
app.use("/api/auth", authRoutes);

// Runs the slow ML + Gemini analysis AFTER the employee already got their reply.
// It updates the saved grievance when it finishes (or marks it "failed").
async function analyzeGrievanceInBackground(grievanceId, complaint) {
    try {
        const flaskResponse = await fetch(
            "http://127.0.0.1:5001/predict",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ complaint })
            }
        );

        const result = await flaskResponse.json();

        if (!flaskResponse.ok) {
            throw new Error(result.error || `ML service returned ${flaskResponse.status}`);
        }

        const gemini = result.gemini_analysis;

        await Grievance.findByIdAndUpdate(grievanceId, {
            // Existing ML results
            category: result.predicted_category,
            confidence: result.confidence,
            priority: result.priority,
            sentiment: result.sentiment?.sentiment,

            // Gemini results
            geminiAnalysis: gemini ? {
                summary: gemini.summary,
                keyIssues: gemini.key_issues,
                urgencyExplanation: gemini.urgency_explanation,
                suggestedHrAction: gemini.suggested_hr_action,
                resolutionSteps: gemini.resolution_steps
            } : null,

            geminiStatus: result.gemini_status === "success" && gemini
                ? "success"
                : "unavailable",

            analysisStatus: "completed"
        });
    } catch (error) {
        console.error(`Background analysis failed for ${grievanceId}:`, error.message);

        await Grievance.findByIdAndUpdate(grievanceId, {
            analysisStatus: "failed"
        }).catch(() => {});
    }
}

// Submit a grievance (employees only).
// The grievance is saved right away and the reply is sent immediately;
// the analysis continues in the background.
app.post(
    "/api/grievances/analyze",
    authenticate,
    authorize("employee"),
    async (req, res) => {
        try {
            const { complaint } = req.body;

            // 1. Validate complaint
            if (
                !complaint ||
                typeof complaint !== "string" ||
                !complaint.trim()
            ) {
                return res.status(400).json({
                    error: "Please provide a valid complaint."
                });
            }

            // 2. Save the grievance straight away
            const newGrievance = await Grievance.create({
                complaint: complaint.trim(),
                submittedBy: req.user._id,
                analysisStatus: "processing"
            });

            // 3. Reply immediately so the employee sees the thank-you page
            res.status(201).json({
                message: "Grievance submitted successfully. Analysis is running.",
                grievance: newGrievance
            });

            // 4. Start the slow analysis (deliberately not awaited)
            analyzeGrievanceInBackground(newGrievance._id, newGrievance.complaint);

        } catch (error) {
            console.error("Grievance submit error:", error);

            return res.status(500).json({
                error: "Unable to submit grievance. Please try again."
            });
        }
    }
);

// GET grievances with filtering and pagination
// HR sees all grievances; employees see only their own
app.get("/api/grievances", authenticate, async (req, res) => {
    try {
        const { category, priority } = req.query;

        // Pagination parameters
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit) || 5)
        );

        const skip = (page - 1) * limit;

        // Build filter
        const filter = {};

        if (category) {
            filter.category = category;
        }

        if (priority) {
            filter.priority = priority;
        }

        // Employees can only see their own grievances
        if (req.user.role !== "hr") {
            filter.submittedBy = req.user._id;
        }

        // Fetch records and total count
        const grievances = await Grievance.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalGrievances = await Grievance.countDocuments(filter);

        return res.status(200).json({
            message: "Grievances fetched successfully",
            pagination: {
                totalGrievances,
                currentPage: page,
                totalPages: Math.ceil(totalGrievances / limit),
                pageSize: limit
            },
            grievances
        });

    } catch (error) {
        console.error("Fetch grievances error:", error);

        return res.status(500).json({
            error: "Unable to fetch grievances."
        });
    }
});

// GET a single grievance by ID (HR: any, employee: only their own)
app.get("/api/grievances/:id", authenticate, async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                error: "Invalid grievance ID"
            });
        }

        const grievance = await Grievance.findById(id);

        // Same 404 for "missing" and "not yours" so IDs can't be probed
        const isOwner =
            grievance &&
            grievance.submittedBy &&
            grievance.submittedBy.toString() === req.user._id.toString();

        if (!grievance || (req.user.role !== "hr" && !isOwner)) {
            return res.status(404).json({
                error: "Grievance not found"
            });
        }

        return res.status(200).json({
            message: "Grievance fetched successfully",
            grievance: grievance
        });

    } catch (error) {
        console.error("Fetch grievance error:", error);

        return res.status(500).json({
            error: "Unable to fetch grievance."
        });
    }
});

// PATCH: Update grievance status (HR only)
app.patch(
    "/api/grievances/:id/status",
    authenticate,
    authorize("hr"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            // Validate MongoDB ID
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    error: "Invalid grievance ID"
                });
            }

            // Validate status
            const allowedStatuses = [
                "Pending",
                "In Progress",
                "Resolved"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    error: "Invalid status. Allowed values: Pending, In Progress, Resolved"
                });
            }

            // Find grievance and update status
            const updatedGrievance = await Grievance.findByIdAndUpdate(
                id,
                { status: status },
                {
                    new: true,
                    runValidators: true
                }
            );

            // Check if grievance exists
            if (!updatedGrievance) {
                return res.status(404).json({
                    error: "Grievance not found"
                });
            }

            return res.status(200).json({
                message: "Grievance status updated successfully",
                grievance: updatedGrievance
            });

        } catch (error) {
            console.error("Update status error:", error);

            return res.status(500).json({
                error: "Unable to update grievance status."
            });
        }
    }
);

// Start server only after MongoDB connects
if (!process.env.JWT_SECRET) {
    console.error("Backend startup failed: JWT_SECRET is not set in .env");
    process.exit(1);
}

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Backend running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Backend startup failed:", error.message);
        process.exit(1);
    });