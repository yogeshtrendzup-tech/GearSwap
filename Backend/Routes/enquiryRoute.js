import express from "express";
import authUser from "../Middlewares/authUser.js";
import {
  createEnquiry,
  getMyEnquiries,
  updateEnquiryStatus,
} from "../Controllers/enquiryController.js";

const enquiryRouter = express.Router();

enquiryRouter.post("/", authUser, createEnquiry);
enquiryRouter.get("/my", authUser, getMyEnquiries);
enquiryRouter.patch("/:id/status", authUser, updateEnquiryStatus);

export default enquiryRouter;
