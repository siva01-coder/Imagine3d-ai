
import multer from "multer";

const errorMiddleware = (err, req, res, next) => {
  console.error("[error]", err.message);

  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image exceeds the maximum 10 MB limit."
        : err.message;
    return res.status(400).json({ success: false, message });
  }

  // fileFilter errors (plain Error thrown via cb)
  if (err.message === "Only JPG and PNG images are allowed.") {
    return res.status(400).json({ success: false, message: err.message });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error."
  });
};

export default errorMiddleware;
