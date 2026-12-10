import express from "express";
import authUser from "../Middlewares/authUser.js";
import { createRateLimiter } from "../Middlewares/rateLimit.js";
import {
  createOrder,
  verifyPayment,
  markPaymentFailed,
  handleRazorpayWebhook,
} from "../Controllers/paymentController.js";

const paymentRouter = express.Router();

const paymentLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many payment requests. Please try again in a few minutes.",
});

// Razorpay webhook uses rawBody captured in server.js
paymentRouter.post("/webhook", handleRazorpayWebhook);

paymentRouter.post("/create-order", authUser, paymentLimiter, createOrder);
paymentRouter.post("/verify", authUser, paymentLimiter, verifyPayment);
paymentRouter.post("/failed", authUser, paymentLimiter, markPaymentFailed);

export default paymentRouter;
