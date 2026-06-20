import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';

// Protect routes middleware
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');

      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');

      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

// Admin middleware
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(401);
    throw new Error('Not authorized as an admin');
  }
};

// Teacher middleware
const teacher = (req, res, next) => {
  if (req.user && (req.user.role === 'teacher' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(401);
    throw new Error('Not authorized as a teacher');
  }
};

// Student middleware
const student = (req, res, next) => {
  if (req.user && req.user.role === 'student') {
    next();
  } else {
    res.status(401);
    throw new Error('Not authorized as a student');
  }
};

// Admin rank middleware (1 = Super Admin, 2 = Admin, 3 = Manager, 4 = Employee, 5 = Data Entry)
const adminRank = (minRank) => {
  return (req, res, next) => {
    if (req.user && req.user.role === 'admin' && req.user.adminRank <= minRank) {
      next();
    } else {
      res.status(401);
      throw new Error(`Not authorized. Required admin rank: ${minRank} or higher`);
    }
  };
};

// Check if user can access subject (teacher who created it or assigned to it)
const canAccessSubject = asyncHandler(async (req, res, next) => {
  const subjectId = req.params.subjectId || req.params.id;
  
  if (!subjectId) {
    res.status(400);
    throw new Error('Subject ID is required');
  }

  const Subject = (await import('../models/subjectModel.js')).default;
  const subject = await Subject.findById(subjectId);

  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }

  // Admin can access all subjects
  if (req.user.role === 'admin') {
    req.subject = subject;
    return next();
  }

  // Check if user created the subject or is assigned to it
  const isCreator = subject.createdBy.toString() === req.user._id.toString();
  const isAssigned = subject.assignedTeachers.some(
    assignment => assignment.teacher.toString() === req.user._id.toString()
  );

  if (isCreator || isAssigned) {
    req.subject = subject;
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized to access this subject');
  }
});

export { protect, admin, teacher, student, adminRank, canAccessSubject };