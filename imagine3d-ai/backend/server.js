// Load environment variables FIRST via dynamic import.
// In ESM, static `import` statements are hoisted and resolved before any
// code runs, so `import "dotenv/config"` does NOT guarantee env is set
// before other modules read process.env at their module scope.
// Dynamic import() executes sequentially, so env.js runs completely
// before app.js (and its transitive imports) are evaluated.

await import("./env.js");

const { default: app }       = await import("./app.js");
const { default: connectDB } = await import("./config/db.js");

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
} catch (error) {
  console.warn("MongoDB unavailable – running without database:", error.message);
}

app.listen(PORT, () => {
  console.log(`Imagine3D API running at http://localhost:${PORT}`);
});
