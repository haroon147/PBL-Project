// Copy this file to .env in the backend directory
// Environment variables for the PBL Management System

export const config = {
  PORT: process.env.PORT || 5000,
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/pbl-system",
  JWT_SECRET: process.env.JWT_SECRET || "pbl_management_system_jwt_secret_key_2024",
  NODE_ENV: process.env.NODE_ENV || "development"
};

// Default credentials for testing
export const defaultCredentials = {
  admin: {
    email: "superadmin@pbl.com",
    password: "admin123",
    role: "admin",
    adminRank: 1
  },
  teacher: {
    email: "teacher1@pbl.com", 
    password: "teacher123",
    role: "teacher"
  },
  student: {
    email: "student1@pbl.com",
    password: "student123", 
    role: "student"
  }
};
