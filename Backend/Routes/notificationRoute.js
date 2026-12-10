import express from "express";
import authUser from "../Middlewares/authUser.js";
import {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../Controllers/notificationController.js";

const notificationRouter = express.Router();

notificationRouter.get("/", authUser, getMyNotifications);
notificationRouter.patch("/read-all", authUser, markAllNotificationsRead);
notificationRouter.patch("/:id/read", authUser, markNotificationRead);
notificationRouter.delete("/:id", authUser, deleteNotification);

export default notificationRouter;
