import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import connectDB from "./config/db.js";
import adminRouter from "./Routes/adminRoute.js";
import userRouter from "./Routes/userRoute.js";
import carRouter from "./Routes/carRoute.js";
import enquiryRouter from "./Routes/enquiryRoute.js";
import notificationRouter from "./Routes/notificationRoute.js";
import contactRouter from "./Routes/contactRoute.js";
import categoryRouter from "./Routes/categoryRoute.js";
import paymentRouter from "./Routes/paymentRoute.js";
import { ensureDefaultPackageAndUserCredits } from "./utils/creditHelpers.js";

dotenv.config();

const app = express();
app.set("trust proxy", 1);

app.use(
  express.json({
    verify: (req, res, buf) => {
      if (req.originalUrl?.startsWith("/api/payment/webhook")) {
        req.rawBody = buf;
      }
    },
  })
);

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
    process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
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

let initPromise = null;

// Database Connection
app.use(async (req, res, next) => {
    try {
        await connectDB();
        if (!initPromise) {
            initPromise = ensureDefaultPackageAndUserCredits().catch((err) => {
                initPromise = null;
                console.error("Default Package/Credits Init Error:", err.message);
            });
        }
        await initPromise;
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
app.use("/api/user", userRouter);
app.use("/api/cars", carRouter);
app.use("/api/enquiries", enquiryRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/contact", contactRouter);
app.use("/api/categories", categoryRouter);
app.use("/api/payment", paymentRouter);

// Test Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "GearSwap Backend API is Running"
    });
});

// Global Error Handler (Multer, JSON parse, unexpected errors)
app.use((err, req, res, next) => {
    if (err?.name === "MulterError") {
        return res.status(400).json({
            success: false,
            message: err.message || "File upload error"
        });
    }
    if (err?.message === "Only image files are allowed") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }
    console.error("Unhandled Server Error:", err?.message || err);
    return res.status(err?.status || 500).json({
        success: false,
        message: process.env.NODE_ENV === "production"
            ? "Internal Server Error"
            : (err?.message || "Internal Server Error")
    });
});

const PORT = process.env.PORT || 8000;

if (!process.env.VERCEL) {
    connectDB().then(async () => {
        try {
            await ensureDefaultPackageAndUserCredits();
        } catch (err) {
            console.error("Default Package/Credits Init Error:", err.message);
        }
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    });
}

export default app;