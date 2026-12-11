import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const PASSWORD_MIN_LENGTH = 10;
const PASSWORD_MAX_BYTES = 72;
const PASSWORD_HASH_ROUNDS = 12;

const COOKIE_OPTS = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

const normalizeEmail = (email) => email.trim().toLowerCase();
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isStrongPassword = (password) =>
  password.length >= PASSWORD_MIN_LENGTH &&
  Buffer.byteLength(password, "utf8") <= PASSWORD_MAX_BYTES &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

function respondWithSession(res, user, statusCode = 200) {
  const token = jwt.sign(
    { id: String(user._id) },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("token", token, COOKIE_OPTS());
  res.status(statusCode).json({
    success: true,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture || "",
    },
  });
}

function isJwtConfigured(res) {
  if (process.env.JWT_SECRET) return true;
  console.error("[auth] JWT_SECRET is not configured.");
  res.status(500).json({ success: false, message: "Server authentication is not configured." });
  return false;
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(422).json({ success: false, message: "Name, email, and password are required." });
  }

  const normalizedName = name.trim();
  const normalizedEmail = normalizeEmail(email);
  if (normalizedName.length > 100) {
    return res.status(422).json({ success: false, message: "Name must be 100 characters or fewer." });
  }
  if (normalizedEmail.length > 254 || !isValidEmail(normalizedEmail)) {
    return res.status(422).json({ success: false, message: "Enter a valid email address." });
  }
  if (!isStrongPassword(password)) {
    return res.status(422).json({
      success: false,
      message: "Password must be 10–72 bytes and include lowercase, uppercase, a number, and a symbol.",
    });
  }
  if (!isJwtConfigured(res)) return;

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    return res.status(409).json({ success: false, message: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
  let user;
  try {
    user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }
    throw error;
  }

  return respondWithSession(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return res.status(422).json({ success: false, message: "Email and password are required." });
  }

  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail.length > 254 || !isValidEmail(normalizedEmail)) {
    return res.status(422).json({ success: false, message: "Enter a valid email address." });
  }
  if (!isJwtConfigured(res)) return;

  const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ success: false, message: "Incorrect email or password." });
  }

  return respondWithSession(res, user);
});

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-__v");
  if (!user) return res.status(404).json({ success: false, message: "User not found." });
  res.json({
    success: true,
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      profilePicture: user.profilePicture || "",
    },
  });
});

export const logout = (req, res) => {
  res.clearCookie("token", COOKIE_OPTS());
  res.json({ success: true, message: "Logged out." });
};
