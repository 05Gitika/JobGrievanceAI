const mongoose = require("mongoose");

// Schema for Gemini-generated analysis
const geminiAnalysisSchema = new mongoose.Schema(
    {
        summary: {
            type: String
        },

        keyIssues: {
            type: [String]
        },

        urgencyExplanation: {
            type: String
        },

        suggestedHrAction: {
            type: String
        },

        resolutionSteps: {
            type: [String]
        }
    },
    {
        _id: false
    }
);


const grievanceSchema = new mongoose.Schema(
    {
        complaint: {
            type: String,
            required: true,
            trim: true
        },

        // ML analysis fields.
        // NOT required: the grievance is saved first, and these are filled
        // in later by analyzeGrievanceInBackground(). No default is set on
        // purpose, so the field simply stays empty until analysis finishes
        // (a null default would fail the enum validators below).
        category: {
            type: String
        },

        confidence: {
            type: Number,
            min: 0,
            max: 100
        },

        priority: {
            type: String,
            enum: ["Critical", "High", "Medium", "Low"]
        },

        sentiment: {
            type: String,
            enum: ["Positive", "Negative", "Neutral"]
        },

        // Gemini analysis
        geminiAnalysis: {
            type: geminiAnalysisSchema,
            default: null
        },

        geminiStatus: {
            type: String,
            enum: ["success", "unavailable"],
            default: "unavailable"
        },

        // Tracks the background ML + Gemini analysis
        analysisStatus: {
            type: String,
            enum: ["processing", "completed", "failed"],
            default: "processing"
        },

        // HR workflow status
        status: {
            type: String,
            enum: ["Pending", "In Progress", "Resolved"],
            default: "Pending"
        },

        submittedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }
    },
    {
        timestamps: true
    }
);

const Grievance = mongoose.model("Grievance", grievanceSchema);

module.exports = Grievance;