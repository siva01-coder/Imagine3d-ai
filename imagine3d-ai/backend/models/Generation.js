import mongoose from "mongoose";

const generationSchema = new mongoose.Schema(
  {
    userId:            { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalImageName: { type: String, default: "" },
    jobId:             { type: String, required: true, unique: true, index: true },
    glbPath:           { type: String, required: true },   // relative: /output/{jobId}/mesh.glb
    fileSize:          { type: Number, default: 0 },
    status:            { type: String, enum: ["completed", "failed"], default: "completed" },
  },
  { timestamps: true }
);

generationSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Generation", generationSchema);
