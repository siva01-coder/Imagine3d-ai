import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import Generation from "../models/Generation.js";
import asyncHandler from "../utils/asyncHandler.js";

// Resolve the absolute path to a GLB given its stored relative glbPath (/output/{jobId}/mesh.glb)
function resolveGlbPath(glbPath) {
  const AI_OUTPUT_DIR = process.env.AI_OUTPUT_DIR ||
    path.resolve("../ai-service/output");
  // glbPath is like /output/{jobId}/mesh.glb — strip leading /output/
  const relative = glbPath.replace(/^\/output\//, "");
  return path.join(AI_OUTPUT_DIR, relative);
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// GET /api/history?page=1&limit=12
export const getHistory = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 12));
  const skip  = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Generation.find({ userId: req.user.id, status: "completed" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Generation.countDocuments({ userId: req.user.id, status: "completed" }),
  ]);

  const enriched = items.map((g) => ({
    ...g,
    modelUrl: `/api/history/${g._id}/model`,
  }));

  res.json({ success: true, data: enriched, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/history/:id
export const getGeneration = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });

  res.json({ success: true, data: { ...gen, modelUrl: `/api/history/${gen._id}/model` } });
});

// GET /api/history/:id/model  — stream the GLB
export const streamModel = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });

  const absPath = resolveGlbPath(gen.glbPath);
  if (!fs.existsSync(absPath)) {
    return res.status(404).json({ success: false, message: "GLB file not found on disk." });
  }

  res.setHeader("Content-Type", "model/gltf-binary");
  res.setHeader("Content-Disposition", `inline; filename="model-${gen.jobId}.glb"`);
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Cache-Control", "private, no-store");
  fs.createReadStream(absPath).pipe(res);
});

// GET /api/history/:id/download
export const downloadModel = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });

  const absPath = resolveGlbPath(gen.glbPath);
  if (!fs.existsSync(absPath)) {
    return res.status(404).json({ success: false, message: "GLB file not found on disk." });
  }

  res.setHeader("Content-Type", "model/gltf-binary");
  res.setHeader("Content-Disposition", `attachment; filename="${gen.originalImageName?.replace(/\.[^.]+$/, "") || "model"}.glb"`);
  res.setHeader("Cache-Control", "private, no-store");
  fs.createReadStream(absPath).pipe(res);
});

// DELETE /api/history/:id
export const deleteGeneration = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });

  res.json({ success: true, message: "Deleted." });
});
