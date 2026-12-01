import express from "express";

import {
    adminLogin,
    getAdminProfile,
    adminLogout
} from "../Controllers/adminController.js";

import authAdmin from "../Middlewares/authMiddleware.js";

const adminRouter = express.Router();

// Admin Login
adminRouter.post("/login", adminLogin);

// Admin Profile
adminRouter.get("/profile", authAdmin, getAdminProfile);

// Admin Logout
adminRouter.post("/logout", authAdmin, adminLogout);

export default adminRouter;