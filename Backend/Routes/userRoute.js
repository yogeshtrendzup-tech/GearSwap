import express from "express";
import authUser from "../Middlewares/authUser.js";
import upload from "../Middlewares/uploadMiddleware.js";
import { createRateLimiter } from "../Middlewares/rateLimit.js";
import {
  registerUser,
  loginUser,
  googleLogin,
  forgotPasswordRequest,
  forgotPasswordVerify,
  forgotPasswordReset,
  updateSecurityQuestion,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  uploadUserAvatar,
  changePassword,
  getDashboardSummary,
  getFavourites,
  addFavourite,
  removeFavourite,
  checkFavourite,
} from "../Controllers/userControllers.js";
import {
  getMyCars,
  getMyCarById,
  createCar,
  updateMyCar,
  markCarAsSold,
  deleteMyCar,
} from "../Controllers/carController.js";
import {
  getMyEnquiries,
  getSentEnquiries,
  getReceivedEnquiries,
  getEnquiryById,
  createEnquiry,
  respondToEnquiry,
  closeEnquiry,
} from "../Controllers/enquiryController.js";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../Controllers/notificationController.js";
import {
  getListingCredits,
  getListingPackages,
  getUserPaymentHistory,
  getUserCreditHistory,
} from "../Controllers/paymentController.js";

const userRouter = express.Router();
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: "Too many authentication attempts. Please try again in 15 minutes.",
});

// Auth
userRouter.post("/register", authLimiter, registerUser);
userRouter.post("/login", authLimiter, loginUser);
userRouter.post("/google-login", authLimiter, googleLogin);
userRouter.post("/forgot-password/request", authLimiter, forgotPasswordRequest);
userRouter.post("/forgot-password/verify", authLimiter, forgotPasswordVerify);
userRouter.post("/forgot-password/reset", authLimiter, forgotPasswordReset);
userRouter.post("/logout", logoutUser);

// Dashboard
userRouter.get("/dashboard", authUser, getDashboardSummary);

// Profile
userRouter.get("/profile", authUser, getUserProfile);
userRouter.put("/profile", authUser, updateUserProfile);
userRouter.put("/security-question", authUser, updateSecurityQuestion);
userRouter.put(
  "/profile/image",
  authUser,
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "avatar", maxCount: 1 },
  ]),
  uploadUserAvatar
);
userRouter.post(
  "/profile/avatar",
  authUser,
  upload.single("avatar"),
  uploadUserAvatar
);
userRouter.put("/change-password", authUser, changePassword);

// Listings
userRouter.get("/listings", authUser, getMyCars);
userRouter.get("/listings/:id", authUser, getMyCarById);
userRouter.post("/listings", authUser, upload.array("images", 8), createCar);
userRouter.put("/listings/:id", authUser, upload.array("images", 8), updateMyCar);
userRouter.patch("/listings/:id/sold", authUser, markCarAsSold);
userRouter.delete("/listings/:id", authUser, deleteMyCar);

// Favourites
userRouter.get("/favourites", authUser, getFavourites);
userRouter.get("/favourites/:carId/check", authUser, checkFavourite);
userRouter.post("/favourites/:carId", authUser, addFavourite);
userRouter.delete("/favourites/:carId", authUser, removeFavourite);

// Enquiries
userRouter.get("/enquiries", authUser, getMyEnquiries);
userRouter.get("/enquiries/sent", authUser, getSentEnquiries);
userRouter.get("/enquiries/received", authUser, getReceivedEnquiries);
userRouter.get("/enquiries/:id", authUser, getEnquiryById);
userRouter.post("/enquiries", authUser, createEnquiry);
userRouter.patch("/enquiries/:id/respond", authUser, respondToEnquiry);
userRouter.patch("/enquiries/:id/close", authUser, closeEnquiry);

// Notifications
userRouter.get("/notifications", authUser, getMyNotifications);
userRouter.patch("/notifications/read-all", authUser, markAllNotificationsRead);
userRouter.patch("/notifications/:id/read", authUser, markNotificationRead);
userRouter.delete("/notifications/:id", authUser, deleteNotification);

// Listing Credits & Packages
userRouter.get("/listing-credits", authUser, getListingCredits);
userRouter.get("/listing-packages", authUser, getListingPackages);
userRouter.get("/payment-history", authUser, getUserPaymentHistory);
userRouter.get("/listing-credit-history", authUser, getUserCreditHistory);

export default userRouter;
