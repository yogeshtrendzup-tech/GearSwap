import express from "express";
import { getPublicCategories } from "../Controllers/categoryController.js";

const categoryRouter = express.Router();

categoryRouter.get("/", getPublicCategories);

export default categoryRouter;

