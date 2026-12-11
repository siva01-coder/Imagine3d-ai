import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import path from "path";
import asyncHandler from "../utils/asyncHandler.js";
import Generation from "../models/Generation.js";

export const generateModel = asyncHandler(async (req, res) => {
  console.log("[generate] POST /api/generate");

  if (!req.file) {
    return res.status(400).json({ success: false, message: "Please upload an image." });
  }
  const aiServiceUrl = process.env.AI_SERVICE_URL?.replace(/\/+$/, "");

  let aiResponse;
  try {
    if (!aiServiceUrl) {
      return res.status(503).json({ success: false, message: "The AI service is not configured." });
    }

    const form = new FormData();
    form.append("image", fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    aiResponse = await axios.post(`${aiServiceUrl}/generate`, form, {
      headers: form.getHeaders(),
      timeout: 600_000,
    });
  } catch (err) {
    const detail = err.response?.data?.detail || err.message;
    console.error(`[generate] FastAPI error: ${detail}`);
    return res.status(502).json({ success: false, message: `AI service error: ${detail}` });
  } finally {
    fs.unlink(req.file.path, () => {});
  }

  const { job_id, glb_path } = aiResponse.data;
  const glbUrl = `${aiServiceUrl}${glb_path}`;

  const AI_OUTPUT_DIR = process.env.AI_OUTPUT_DIR ||
    path.resolve("../ai-service/output");
  const glbAbsPath = path.join(AI_OUTPUT_DIR, job_id, "mesh.glb");
  let fileSize = 0;
  try { fileSize = fs.statSync(glbAbsPath).size; } catch { /* non-fatal */ }

  await Generation.create({
    userId:            req.user.id,
    originalImageName: req.file.originalname,
    jobId:             job_id,
    glbPath:           glb_path,
    fileSize,
    status:            "completed",
  });

  res.status(200).json({ success: true, job_id, glb_url: glbUrl });
});
