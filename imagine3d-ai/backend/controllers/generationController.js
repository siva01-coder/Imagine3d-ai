
import mongoose from "mongoose";

import {
  createGeneration,
  getAllGenerations,
  getGenerationById,
  deleteGenerationById
} from "../services/generationService.js";

import asyncHandler from "../utils/asyncHandler.js";

import fs from "fs/promises";
import path from "path";

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload an image."
    });
  }

  const generation = await createGeneration(req.file);

  res.status(201).json({
    success: true,
    message: "Image uploaded successfully.",
    data: generation
  });
});

export const getGenerations = asyncHandler(async (req, res) => {
  const generations = await getAllGenerations();

  res.status(200).json({
    success: true,
    count: generations.length,
    data: generations
  });
});

export const getGeneration = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid generation ID."
    });
  }

  const generation = await getGenerationById(id);

  if (!generation) {
    return res.status(404).json({
      success: false,
      message: "Generation not found."
    });
  }

  res.status(200).json({
    success: true,
    data: generation
  });
});

export const deleteGeneration = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid generation ID."
    });
  }

  const generation = await deleteGenerationById(id);

  if (!generation) {
    return res.status(404).json({
      success: false,
      message: "Generation not found."
    });
  }

  try {
    await fs.unlink(
      path.join(process.cwd(), "uploads", generation.originalImage)
    );
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  res.status(200).json({
    success: true,
    message: "Generation deleted successfully."
  });
});
