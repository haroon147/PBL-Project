// Environment variables for the PBL Management System
// Copy config.example.js to config.js to customize (config.js is gitignored).
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

export const config = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/pbl-system",
  JWT_SECRET: process.env.JWT_SECRET || "pbl_management_system_jwt_secret_key_2024",
  NODE_ENV: process.env.NODE_ENV || "development"
};
