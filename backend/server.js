import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import evaluationMeasureRoutes from "./routes/evaluationMeasureRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import { generateMockData } from "./utils/mockData.js";
import { config } from "./config.js";

const app = express();
const PORT = config.PORT;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/users", userRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/evaluation-measures", evaluationMeasureRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/teacher", teacherRoutes);

// MongoDB connection
mongoose
  .connect(config.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected...");
    console.log(`Database: ${config.MONGODB_URI}`);

    // For demo purposes, we'll generate mock data if none exists
    generateMockData();

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${config.NODE_ENV}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

// Root route
app.get("/", (req, res) => {
  res.send("PBL Management System API is running...");
});

// 404 handler for unmatched API routes
app.use((req, res, next) => {
  res.status(404).json({ message: `Not found - ${req.originalUrl}` });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    message: err.message || "Something went wrong!",
  });
});
