import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email:          { type: String, required: true, unique: true, lowercase: true, trim: true },
    name:           { type: String, required: true, trim: true, maxlength: 100 },
    passwordHash:   { type: String, required: true, select: false },
    profilePicture: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
