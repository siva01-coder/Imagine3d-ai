import express from "express";
import upload from "../middleware/uploadMiddleware.js";
import { generateModel } from "../controllers/generateController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, upload.single("image"), generateModel);

export default router;
