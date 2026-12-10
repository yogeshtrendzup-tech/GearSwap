import express from "express";
import authUser from "../Middlewares/authUser.js";
import upload from "../Middlewares/uploadMiddleware.js";
import {
  getActiveCars,
  getMyCars,
  getCarById,
  createCar,
  updateMyCar,
  markCarAsSold,
  deleteMyCar,
} from "../Controllers/carController.js";

const carRouter = express.Router();

// Public active cars
carRouter.get("/", getActiveCars);

// Protected user's own listings
carRouter.get("/my", authUser, getMyCars);
carRouter.post("/", authUser, upload.array("images", 8), createCar);
carRouter.put("/:id", authUser, updateMyCar);
carRouter.patch("/:id/sold", authUser, markCarAsSold);
carRouter.delete("/:id", authUser, deleteMyCar);

// Single car detail
carRouter.get("/:id", getCarById);

export default carRouter;
