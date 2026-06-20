import express from 'express';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';
import Subject from '../models/subjectModel.js';
import Student from '../models/studentModel.js';
import Evaluation from '../models/evaluationModel.js';
import EvaluationResult from '../models/evaluationResultModel.js';
import { protect, admin, adminRank } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get admin dashboard data
// @route   GET /api/admin/dashboard
// @access  Admin
router.get('/dashboard', protect, admin, asyncHandler(async (req, res) => {
  // Count teachers
  const teachers = await User.countDocuments({ role: 'teacher' });
  
  // Count subjects
  const subjects = await Subject.countDocuments();
  
  // Count total students
  const totalStudents = await Student.countDocuments();
  
  // Count evaluations
  const evaluations = await Evaluation.countDocuments();
  
  // Find projects with complete evaluations vs ongoing
  const subjectsWithStudents = await Subject.find();
  
  let completedProjects = 0;
  let ongoingProjects = 0;
  let draftProjects = 0;
  
  for (const subject of subjectsWithStudents) {
    const studentsCount = await Student.countDocuments({ subject: subject._id });
    const evaluationsCount = await Evaluation.countDocuments({ subject: subject._id });
    
    if (subject.status === 'draft') {
      draftProjects++;
    } else if (studentsCount > 0 && evaluationsCount >= studentsCount) {
      completedProjects++;
    } else if (studentsCount > 0) {
      ongoingProjects++;
    }
  }
  
  res.json({
    teachers,
    subjects,
    completedProjects,
    ongoingProjects,
    draftProjects,
    totalStudents,
    evaluations
  });
}));

// @desc    Get all teachers
// @route   GET /api/admin/teachers
// @access  Admin
router.get('/teachers', protect, admin, asyncHandler(async (req, res) => {
  const teachers = await User.find({ role: 'teacher' })
    .select('-password')
    .sort({ name: 1 });
  
  res.json(teachers);
}));

// @desc    Get all subjects with details
// @route   GET /api/admin/subjects
// @access  Admin
router.get('/subjects', protect, admin, asyncHandler(async (req, res) => {
  const subjects = await Subject.find()
    .populate('createdBy', 'name email')
    .populate('assignedTeachers.teacher', 'name email')
    .populate('assignedTeachers.assignedBy', 'name email')
    .sort({ createdAt: -1 });
  
  res.json(subjects);
}));

// @desc    Assign teachers to a subject
// @route   POST /api/admin/subjects/:subjectId/assign-teachers
// @access  Admin
router.post('/subjects/:subjectId/assign-teachers', protect, admin, asyncHandler(async (req, res) => {
  const { teachers, evaluationStartDate, evaluationEndDate } = req.body;
  
  if (!teachers || !Array.isArray(teachers) || teachers.length === 0) {
    res.status(400);
    throw new Error('Teachers array is required');
  }
  
  if (!evaluationStartDate || !evaluationEndDate) {
    res.status(400);
    throw new Error('Evaluation start and end dates are required');
  }
  
  if (new Date(evaluationStartDate) >= new Date(evaluationEndDate)) {
    res.status(400);
    throw new Error('Evaluation start date must be before end date');
  }
  
  const subject = await Subject.findById(req.params.subjectId);
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  
  // Validate that all teachers exist and are teachers
  const teacherIds = teachers.map(t => t.teacherId);
  const existingTeachers = await User.find({ 
    _id: { $in: teacherIds }, 
    role: 'teacher' 
  });
  
  if (existingTeachers.length !== teacherIds.length) {
    res.status(400);
    throw new Error('One or more teachers not found or invalid role');
  }
  
  // Check for duplicate assignments
  const existingTeacherIds = subject.assignedTeachers.map(at => at.teacher.toString());
  const duplicateTeachers = teacherIds.filter(id => existingTeacherIds.includes(id));
  
  if (duplicateTeachers.length > 0) {
    res.status(400);
    throw new Error('One or more teachers are already assigned to this subject');
  }
  
  // Add new teacher assignments
  const newAssignments = teacherIds.map(teacherId => ({
    teacher: teacherId,
    assignedBy: req.user._id,
    evaluationStartDate: new Date(evaluationStartDate),
    evaluationEndDate: new Date(evaluationEndDate)
  }));
  
  subject.assignedTeachers.push(...newAssignments);
  subject.status = 'active'; // Activate subject when teachers are assigned
  
  await subject.save();
  
  await subject.populate('createdBy', 'name email');
  await subject.populate('assignedTeachers.teacher', 'name email');
  await subject.populate('assignedTeachers.assignedBy', 'name email');
  
  res.json(subject);
}));

// @desc    Remove teacher assignment from subject
// @route   DELETE /api/admin/subjects/:subjectId/teachers/:teacherId
// @access  Admin
router.delete('/subjects/:subjectId/teachers/:teacherId', protect, admin, asyncHandler(async (req, res) => {
  const subject = await Subject.findById(req.params.subjectId);
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  
  const teacherId = req.params.teacherId;
  const assignmentIndex = subject.assignedTeachers.findIndex(
    at => at.teacher.toString() === teacherId
  );
  
  if (assignmentIndex === -1) {
    res.status(404);
    throw new Error('Teacher assignment not found');
  }
  
  subject.assignedTeachers.splice(assignmentIndex, 1);
  
  // If no teachers assigned, set status to draft
  if (subject.assignedTeachers.length === 0) {
    subject.status = 'draft';
  }
  
  await subject.save();
  
  await subject.populate('createdBy', 'name email');
  await subject.populate('assignedTeachers.teacher', 'name email');
  await subject.populate('assignedTeachers.assignedBy', 'name email');
  
  res.json(subject);
}));

// @desc    Get evaluation results for a subject
// @route   GET /api/admin/subjects/:subjectId/results
// @access  Admin
router.get('/subjects/:subjectId/results', protect, admin, asyncHandler(async (req, res) => {
  const results = await EvaluationResult.find({ subject: req.params.subjectId })
    .populate('student', 'sapId name email projectTitle')
    .populate('evaluations.evaluator', 'name email')
    .sort({ 'student.name': 1 });
  
  res.json(results);
}));

// @desc    Get all evaluation results
// @route   GET /api/admin/results
// @access  Admin
router.get('/results', protect, admin, asyncHandler(async (req, res) => {
  const results = await EvaluationResult.find()
    .populate('student', 'sapId name email projectTitle')
    .populate('subject', 'name')
    .populate('evaluations.evaluator', 'name email')
    .sort({ createdAt: -1 });
  
  res.json(results);
}));

export default router;