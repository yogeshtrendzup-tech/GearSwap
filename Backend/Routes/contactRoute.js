import express from "express";
import { submitContactForm } from "../Controllers/contactController.js";
import { createRateLimiter } from "../Middlewares/rateLimit.js";

const contactRouter = express.Router();

const contactLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: "Too many support/contact submissions. Please try again later.",
});

contactRouter.post("/", contactLimiter, submitContactForm);

export default contactRouter;
