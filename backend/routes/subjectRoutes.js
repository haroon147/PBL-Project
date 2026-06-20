import express from "express";
import asyncHandler from "express-async-handler";
import Subject from "../models/subjectModel.js";
import { protect, teacher, admin, canAccessSubject } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Create a new subject
// @route   POST /api/subjects
// @access  Teacher/Admin
router.post(
  "/",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const subject = await Subject.create({
      name,
      description: description || '',
      createdBy: req.user._id,
      status: 'draft'
    });

    if (subject) {
      await subject.populate('createdBy', 'name email');
      res.status(201).json(subject);
    } else {
      res.status(400);
      throw new Error("Invalid subject data");
    }
  })
);

// @desc    Get all subjects accessible to user
// @route   GET /api/subjects
// @access  Teacher/Admin
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    let filter = {};
    
    // If user is admin, return all subjects
    if (req.user.role === "admin") {
      filter = {};
    } else {
      // If user is teacher, return subjects they created or are assigned to
      filter = {
        $or: [
          { createdBy: req.user._id },
          { 'assignedTeachers.teacher': req.user._id }
        ]
      };
    }

    const subjects = await Subject.find(filter)
      .populate('createdBy', 'name email')
      .populate('assignedTeachers.teacher', 'name email')
      .populate('assignedTeachers.assignedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(subjects);
  })
);

// @desc    Get subject by id with access control
// @route   GET /api/subjects/:id
// @access  Teacher/Admin (with subject access)
router.get(
  "/:id",
  protect,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const subject = await Subject.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('assignedTeachers.teacher', 'name email')
      .populate('assignedTeachers.assignedBy', 'name email');

    if (subject) {
      res.json(subject);
    } else {
      res.status(404);
      throw new Error("Subject not found");
    }
  })
);

// @desc    Update subject (only creator or admin)
// @route   PUT /api/subjects/:id
// @access  Teacher/Admin (creator only)
router.put(
  "/:id",
  protect,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const subject = req.subject;

    // Only creator or admin can update
    if (subject.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the creator can update this subject");
    }

    subject.name = req.body.name || subject.name;
    subject.description = req.body.description || subject.description;
    subject.status = req.body.status || subject.status;

    const updatedSubject = await subject.save();
    await updatedSubject.populate('createdBy', 'name email');
    await updatedSubject.populate('assignedTeachers.teacher', 'name email');
    await updatedSubject.populate('assignedTeachers.assignedBy', 'name email');

    res.json(updatedSubject);
  })
);

// @desc    Delete subject (only creator or admin)
// @route   DELETE /api/subjects/:id
// @access  Teacher/Admin (creator only)
router.delete(
  "/:id",
  protect,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const subject = req.subject;

    // Only creator or admin can delete
    if (subject.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the creator can delete this subject");
    }

    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: "Subject removed" });
  })
);

export default router;
