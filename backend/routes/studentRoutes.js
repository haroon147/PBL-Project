import express from "express";
import asyncHandler from "express-async-handler";
import Student from "../models/studentModel.js";
import Subject from "../models/subjectModel.js";
import { protect, teacher, admin, canAccessSubject } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Get students for a subject
// @route   GET /api/students/subject/:subjectId
// @access  Teacher/Admin (with subject access)
router.get(
  "/subject/:subjectId",
  protect,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const students = await Student.find({ subject: req.params.subjectId })
      .populate('addedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(students);
  })
);

// @desc    Add a single student
// @route   POST /api/students
// @access  Teacher/Admin (with subject access)
router.post(
  "/",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const { sapId, name, email, projectTitle, subjectId } = req.body;

    // Verify subject access
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    // Only the subject creator (or an admin) manages its student list
    const isCreator = subject.createdBy.toString() === req.user._id.toString();

    if (!isCreator && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the subject creator can add students to this subject");
    }

    // Check if this student is already enrolled in this subject
    const existingStudent = await Student.findOne({ sapId, subject: subjectId });
    if (existingStudent) {
      res.status(400);
      throw new Error("Student with this SAP ID is already enrolled in this subject");
    }

    const student = await Student.create({
      sapId,
      name,
      email,
      projectTitle,
      subject: subjectId,
      addedBy: req.user._id
    });

    await student.populate('addedBy', 'name email');
    res.status(201).json(student);
  })
);

// @desc    Bulk add students (pre-parsed from an Excel file on the client)
// @route   POST /api/students/bulk
// @access  Teacher/Admin (with subject access)
router.post(
  "/bulk",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const { subjectId, students: rows } = req.body;

    if (!subjectId || !Array.isArray(rows) || rows.length === 0) {
      res.status(400);
      throw new Error("Subject ID and a non-empty students array are required");
    }

    // Verify subject access
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    const isCreator = subject.createdBy.toString() === req.user._id.toString();

    if (!isCreator && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the subject creator can add students to this subject");
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // accounts for header row in the source spreadsheet

      if (!row.sapId || !row.name || !row.email || !row.projectTitle) {
        errors.push(`Row ${rowNumber}: Missing required fields (sapId, name, email, projectTitle)`);
        continue;
      }

      const existingStudent = await Student.findOne({ sapId: row.sapId, subject: subjectId });
      if (existingStudent) {
        errors.push(`Row ${rowNumber}: Student with SAP ID ${row.sapId} is already enrolled in this subject`);
        continue;
      }

      const student = await Student.create({
        sapId: row.sapId.toString(),
        name: row.name,
        email: row.email,
        projectTitle: row.projectTitle,
        subject: subjectId,
        addedBy: req.user._id
      });

      created.push(student);
    }

    res.status(201).json({
      added: created.length,
      errors,
      students: created
    });
  })
);

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Teacher/Admin (with subject access)
router.put(
  "/:id",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      res.status(404);
      throw new Error("Student not found");
    }

    // Verify subject access
    const subject = await Subject.findById(student.subject);
    const isCreator = subject.createdBy.toString() === req.user._id.toString();

    if (!isCreator && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the subject creator can update this student");
    }

    student.name = req.body.name || student.name;
    student.email = req.body.email || student.email;
    student.projectTitle = req.body.projectTitle || student.projectTitle;
    student.status = req.body.status || student.status;

    const updatedStudent = await student.save();
    await updatedStudent.populate('addedBy', 'name email');

    res.json(updatedStudent);
  })
);

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Teacher/Admin (with subject access)
router.delete(
  "/:id",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id);
    
    if (!student) {
      res.status(404);
      throw new Error("Student not found");
    }

    // Verify subject access
    const subject = await Subject.findById(student.subject);
    const isCreator = subject.createdBy.toString() === req.user._id.toString();

    if (!isCreator && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the subject creator can delete this student");
    }

    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student removed" });
  })
);

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Teacher/Admin (with subject access)
router.get(
  "/:id",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const student = await Student.findById(req.params.id)
      .populate('subject', 'name')
      .populate('addedBy', 'name email');

    if (!student) {
      res.status(404);
      throw new Error("Student not found");
    }

    // Verify subject access
    const subject = await Subject.findById(student.subject._id);
    const isCreator = subject.createdBy.toString() === req.user._id.toString();
    const isAssigned = subject.assignedTeachers.some(
      assignment => assignment.teacher.toString() === req.user._id.toString()
    );

    if (!isCreator && !isAssigned && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Not authorized to view this student");
    }

    res.json(student);
  })
);

export default router;