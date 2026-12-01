import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import adminRouter from "./Routes/adminRoute.js";

dotenv.config();

const app = express();

app.use(express.json());

// Cookie Parser
app.use(cookieParser());

const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL,
    process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : null,
    ...(process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(",").map(o => o.trim())
        : [])
].filter(Boolean);

// CORS Configuration
app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));

// Database Connection
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.log("Database Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// API Routes
app.use("/api/admin", adminRouter);

// Test Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "GearSwap Backend API is Running"
    });
});

const PORT = process.env.PORT || 8000;

if (!process.env.VERCEL) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    });
}

export default app;