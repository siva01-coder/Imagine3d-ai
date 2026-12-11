
import express from "express";

import upload from "../middleware/uploadMiddleware.js";

import {
  uploadImage,
  getGenerations,
  getGeneration,
  deleteGeneration
} from "../controllers/generationController.js";

const router = express.Router();

router.post(
  "/upload",
  upload.single("image"),
  uploadImage
);

router.get("/", getGenerations);

router.get("/:id", getGeneration);

router.delete("/:id", deleteGeneration);

export default router;
