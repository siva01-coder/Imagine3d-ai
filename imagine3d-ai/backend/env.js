// This file must be the first module executed.
// It loads .env synchronously before any other module (including app.js)
// can read process.env — critical for ESM where static imports are hoisted.
import { config } from "dotenv";
const result = config();
if (result.error) {
  console.warn("[env] .env file not found, using system environment variables");
} else {
  console.log("[env] .env loaded");
}
