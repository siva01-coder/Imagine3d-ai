import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getHistory,
  getGeneration,
  streamModel,
  downloadModel,
  deleteGeneration,
} from "../controllers/historyController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/",          getHistory);
router.get("/:id",       getGeneration);
router.get("/:id/model", streamModel);
router.get("/:id/download", downloadModel);
router.delete("/:id",    deleteGeneration);

export default router;
