import express from "express";

import {
  adminLogin,
  getAdminProfile,
  adminLogout,
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
  getAllCarsAdmin,
  getCarByIdAdmin,
  updateCarStatusAdmin,
  updateCarAdmin,
  deleteCarAdmin,
  getAllEnquiriesAdmin,
  getEnquiryByIdAdmin,
  updateEnquiryStatusAdmin,
  deleteEnquiryAdmin,
} from "../Controllers/adminController.js";
import {
  getAdminDashboard,
  getAdminAnalytics,
} from "../Controllers/analyticsController.js";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "../Controllers/categoryController.js";
import {
  getAllContactsAdmin,
  updateContactStatusAdmin,
  deleteContactAdmin,
} from "../Controllers/contactController.js";
import {
  getAllPackagesAdmin,
  createPackageAdmin,
  updatePackageAdmin,
  togglePackageStatusAdmin,
  getAllPurchasesAdmin,
  getAllCreditHistoryAdmin,
  manualAdjustCreditsAdmin,
} from "../Controllers/paymentController.js";

import authAdmin from "../Middlewares/authMiddleware.js";
import { createRateLimiter } from "../Middlewares/rateLimit.js";

const adminRouter = express.Router();
const adminAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many admin login attempts. Please try again in 15 minutes.",
});

// Auth
adminRouter.post("/login", adminAuthLimiter, adminLogin);
adminRouter.get("/profile", authAdmin, getAdminProfile);
adminRouter.post("/logout", authAdmin, adminLogout);

// Dashboard & Analytics
adminRouter.get("/dashboard", authAdmin, getAdminDashboard);
adminRouter.get("/analytics", authAdmin, getAdminAnalytics);

// Users
adminRouter.get("/users", authAdmin, getAllUsers);
adminRouter.get("/users/:id", authAdmin, getUserById);
adminRouter.patch("/users/:id/status", authAdmin, updateUserStatus);
adminRouter.delete("/users/:id", authAdmin, deleteUser);

// Cars
adminRouter.get("/cars", authAdmin, getAllCarsAdmin);
adminRouter.get("/cars/:id", authAdmin, getCarByIdAdmin);
adminRouter.patch("/cars/:id/status", authAdmin, updateCarStatusAdmin);
adminRouter.put("/cars/:id", authAdmin, updateCarAdmin);
adminRouter.delete("/cars/:id", authAdmin, deleteCarAdmin);

// Enquiries
adminRouter.get("/enquiries", authAdmin, getAllEnquiriesAdmin);
adminRouter.get("/enquiries/:id", authAdmin, getEnquiryByIdAdmin);
adminRouter.patch("/enquiries/:id/status", authAdmin, updateEnquiryStatusAdmin);
adminRouter.delete("/enquiries/:id", authAdmin, deleteEnquiryAdmin);

// Categories
adminRouter.get("/categories", authAdmin, getAllCategories);
adminRouter.get("/categories/:id", authAdmin, getCategoryById);
adminRouter.post("/categories", authAdmin, createCategory);
adminRouter.put("/categories/:id", authAdmin, updateCategory);
adminRouter.patch("/categories/:id/status", authAdmin, updateCategoryStatus);
adminRouter.delete("/categories/:id", authAdmin, deleteCategory);

// Contact Messages
adminRouter.get("/contacts", authAdmin, getAllContactsAdmin);
adminRouter.patch("/contacts/:id/status", authAdmin, updateContactStatusAdmin);
adminRouter.delete("/contacts/:id", authAdmin, deleteContactAdmin);

// Listing Packages & Payments
adminRouter.get("/packages", authAdmin, getAllPackagesAdmin);
adminRouter.post("/packages", authAdmin, createPackageAdmin);
adminRouter.put("/packages/:id", authAdmin, updatePackageAdmin);
adminRouter.patch("/packages/:id/status", authAdmin, togglePackageStatusAdmin);
adminRouter.get("/payments", authAdmin, getAllPurchasesAdmin);
adminRouter.get("/credit-history", authAdmin, getAllCreditHistoryAdmin);
adminRouter.post("/credits/adjust", authAdmin, manualAdjustCreditsAdmin);

export default adminRouter;
