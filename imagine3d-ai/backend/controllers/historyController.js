import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import axios from "axios";
import Generation from "../models/Generation.js";
import asyncHandler from "../utils/asyncHandler.js";

// Resolve the absolute path to a GLB given its stored relative glbPath (/output/{jobId}/mesh.glb)
function resolveGlbPath(glbPath) {
  if (!isValidGlbPath(glbPath)) return null;
  const outputDir = path.resolve(process.env.AI_OUTPUT_DIR || "../ai-service/output");
  const relative = glbPath.replace(/^\/output\//, "");
  const absolutePath = path.resolve(outputDir, relative);
  return absolutePath.startsWith(`${outputDir}${path.sep}`) ? absolutePath : null;
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isValidGlbPath(glbPath) {
  return typeof glbPath === "string" && /^\/output\/[0-9a-f-]+\/mesh\.glb$/i.test(glbPath);
}

function setModelHeaders(res, gen, download) {
  const fileStem = (path.basename(gen.originalImageName || "model")
    .replace(/\.[^.]+$/, "")
    .replace(/["\r\n]/g, "")) || "model";
  res.setHeader("Content-Type", "model/gltf-binary");
  res.setHeader(
    "Content-Disposition",
    `${download ? "attachment" : "inline"}; filename="${download ? fileStem : `model-${gen.jobId}`}.glb"`
  );
  res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
  res.setHeader("Cache-Control", "private, no-store");
}

async function pipeGlb(res, gen, download = false) {
  const localPath = resolveGlbPath(gen.glbPath);
  if (!localPath) {
    return res.status(404).json({ success: false, message: "Invalid GLB path." });
  }

  if (fs.existsSync(localPath)) {
    setModelHeaders(res, gen, download);
    const stream = fs.createReadStream(localPath);
    stream.on("error", (error) => {
      console.error("[history] Local GLB stream failed.", { code: error.code || "stream_error" });
      if (res.headersSent) res.destroy(error);
      else res.status(500).json({ success: false, message: "Failed to read the GLB file." });
    });
    return stream.pipe(res);
  }

  const aiServiceUrl = process.env.AI_SERVICE_URL?.replace(/\/+$/, "");
  if (!aiServiceUrl) {
    return res.status(503).json({ success: false, message: "The AI service is not configured." });
  }

  let upstream;
  try {
    upstream = await axios.get(`${aiServiceUrl}${gen.glbPath}`, {
      responseType: "stream",
      timeout: 60_000,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: "GLB file not found on the AI service." });
    }
    console.error("[history] AI service GLB request failed.", {
      status: error.response?.status || "network_error",
    });
    return res.status(502).json({ success: false, message: "The AI service could not provide this model." });
  }

  setModelHeaders(res, gen, download);
  upstream.data.on("error", (error) => {
    console.error("[history] AI service GLB stream failed.", { code: error.code || "stream_error" });
    if (res.headersSent) res.destroy(error);
    else res.status(502).json({ success: false, message: "The AI service could not provide this model." });
  });
  return upstream.data.pipe(res);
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
  if (!isValidGlbPath(gen.glbPath)) {
    return res.status(404).json({ success: false, message: "Generation has an invalid GLB path." });
  }

  res.json({ success: true, data: { ...gen, modelUrl: `/api/history/${gen._id}/model` } });
});

// GET /api/history/:id/model  — stream the GLB
export const streamModel = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });
  return pipeGlb(res, gen);
});

// GET /api/history/:id/download
export const downloadModel = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid ID." });
  }
  const gen = await Generation.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!gen) return res.status(404).json({ success: false, message: "Generation not found." });
  return pipeGlb(res, gen, true);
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
