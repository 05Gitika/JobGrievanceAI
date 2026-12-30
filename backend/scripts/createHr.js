// Usage: node scripts/createHr.js "Priya Sharma" hr@company.com StrongPassword123
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/user");

(async () => {
    const [name, email, password] = process.argv.slice(2);

    if (!name || !email || !password) {
        console.error('Usage: node scripts/createHr.js "<name>" <email> <password>');
        process.exit(1);
    }

    try {
        await connectDB();

        if (await User.findOne({ email: email.toLowerCase() })) {
            console.error("A user with that email already exists.");
            process.exit(1);
        }

        const hr = await User.create({ name, email, password, role: "hr" });
        console.log(`HR user created: ${hr.email}`);
    } catch (error) {
        console.error("Failed:", error.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
})();