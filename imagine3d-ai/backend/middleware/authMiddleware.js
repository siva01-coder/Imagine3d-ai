import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    console.error("[auth] JWT_SECRET is not configured.");
    return res.status(500).json({ success: false, message: "Server authentication is not configured." });
  }

  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).json({ success: false, message: "Not authenticated." });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
  }
};

export default authMiddleware;
