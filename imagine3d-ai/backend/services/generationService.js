
import Generation from "../models/Generation.js";

export const createGeneration = async (file) => {
  const generation = await Generation.create({
    originalImage: file.filename,
    originalImageName: file.originalname,
    status: "uploaded"
  });

  return generation;
};

export const getAllGenerations = async () => {
  return await Generation.find()
    .sort({ createdAt: -1 });
};

export const getGenerationById = async (id) => {
  return await Generation.findById(id);
};

export const deleteGenerationById = async (id) => {
  return await Generation.findByIdAndDelete(id);
};
