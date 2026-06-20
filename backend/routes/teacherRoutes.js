import express from "express";
import asyncHandler from "express-async-handler";
import Subject from "../models/subjectModel.js";
import Student from "../models/studentModel.js";
import Evaluation from "../models/evaluationModel.js";
import EvaluationMeasure from "../models/evaluationMeasureModel.js";
import EvaluationResult from "../models/evaluationResultModel.js";
import { protect, teacher, canAccessSubject } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Get teacher dashboard data
// @route   GET /api/teacher/dashboard
// @access  Teacher
router.get(
  "/dashboard",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    // Get subjects assigned to this teacher
    const subjects = await Subject.find({
      $or: [
        { createdBy: req.user._id },
        { 'assignedTeachers.teacher': req.user._id }
      ]
    });
    
    const subjectIds = subjects.map((s) => s._id);

    // Count students in teacher's subjects
    const students = await Student.countDocuments({
      subject: { $in: subjectIds },
    });

    // Count completed evaluations by this teacher
    const evaluationsCompleted = await Evaluation.countDocuments({
      subject: { $in: subjectIds },
      evaluator: req.user._id,
    });

    // Count pending evaluations (students not yet evaluated by this teacher)
    const studentsInSubjects = await Student.find({ subject: { $in: subjectIds } });
    const studentIds = studentsInSubjects.map(s => s._id);
    
    const evaluatedStudentIds = await Evaluation.find({
      subject: { $in: subjectIds },
      evaluator: req.user._id,
    }).distinct('student');
    
    const evaluationsPending = studentIds.length - evaluatedStudentIds.length;

    // Calculate grade distribution for this teacher's evaluations
    const evaluations = await Evaluation.find({
      subject: { $in: subjectIds },
      evaluator: req.user._id,
    });

    const gradeDistribution = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    const gradeBucket = (grade) => grade?.charAt(0) || 'F';

    for (const evaluation of evaluations) {
      const bucket = gradeBucket(evaluation.grade);
      gradeDistribution[bucket] = (gradeDistribution[bucket] || 0) + 1;
    }

    res.json({
      stats: {
        subjects: subjects.length,
        students,
        evaluationsCompleted,
        evaluationsPending,
      },
      gradeDistribution,
    });
  })
);

// @desc    Get subjects the logged-in teacher has been assigned to evaluate
// @route   GET /api/teacher/subjects
// @access  Teacher
router.get(
  "/subjects",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const subjects = await Subject.find({
      'assignedTeachers.teacher': req.user._id
    })
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    const now = new Date();
    const result = subjects.map((subject) => {
      const assignment = subject.assignedTeachers.find(
        (at) => at.teacher.toString() === req.user._id.toString()
      );
      const isOpen =
        now >= assignment.evaluationStartDate && now <= assignment.evaluationEndDate;

      return {
        _id: subject._id,
        name: subject.name,
        createdBy: subject.createdBy,
        evaluationStartDate: assignment.evaluationStartDate,
        evaluationEndDate: assignment.evaluationEndDate,
        isOpen,
      };
    });

    res.json(result);
  })
);

// @desc    Get students assigned to the logged-in teacher for a subject
// @route   GET /api/teacher/assigned-students/:subjectId
// @access  Teacher
router.get(
  "/assigned-students/:subjectId",
  protect,
  teacher,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const subjectId = req.params.subjectId;
    const subject = req.subject;

    // Check if teacher is assigned to this subject and within evaluation period
    const teacherAssignment = subject.assignedTeachers.find(
      at => at.teacher.toString() === req.user._id.toString()
    );

    if (!teacherAssignment) {
      res.status(403);
      throw new Error("You are not assigned to evaluate this subject");
    }

    const now = new Date();
    if (now < teacherAssignment.evaluationStartDate || now > teacherAssignment.evaluationEndDate) {
      res.status(403);
      throw new Error("Evaluation period has not started or has ended");
    }

    const students = await Student.find({ subject: subjectId })
      .populate('addedBy', 'name email')
      .sort({ name: 1 });

    res.json(students);
  })
);

// @desc    Get evaluation measures for a subject
// @route   GET /api/teacher/subjects/:subjectId/evaluation-measures
// @access  Teacher
router.get(
  "/subjects/:subjectId/evaluation-measures",
  protect,
  teacher,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const measures = await EvaluationMeasure.find({ subject: req.params.subjectId })
      .sort({ createdAt: -1 });

    res.json(measures);
  })
);

// @desc    Submit evaluation for a student
// @route   POST /api/teacher/evaluations
// @access  Teacher
router.post(
  "/evaluations",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const { studentId, subjectId, measures, totalScore, overallComments } = req.body;

    // Verify subject access and evaluation period
    const subject = await Subject.findById(subjectId);
    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    const teacherAssignment = subject.assignedTeachers.find(
      at => at.teacher.toString() === req.user._id.toString()
    );

    if (!teacherAssignment) {
      res.status(403);
      throw new Error("You are not assigned to evaluate this subject");
    }

    const now = new Date();
    if (now < teacherAssignment.evaluationStartDate || now > teacherAssignment.evaluationEndDate) {
      res.status(403);
      throw new Error("Evaluation period has not started or has ended");
    }

    // Verify student exists and belongs to subject
    const student = await Student.findById(studentId);
    if (!student || student.subject.toString() !== subjectId) {
      res.status(404);
      throw new Error("Student not found or doesn't belong to this subject");
    }

    // Calculate grade based on total score
    const calculateGrade = (score) => {
      if (score >= 97) return 'A+';
      if (score >= 93) return 'A';
      if (score >= 90) return 'A-';
      if (score >= 87) return 'B+';
      if (score >= 83) return 'B';
      if (score >= 80) return 'B-';
      if (score >= 77) return 'C+';
      if (score >= 73) return 'C';
      if (score >= 70) return 'C-';
      if (score >= 60) return 'D';
      return 'F';
    };

    const grade = calculateGrade(totalScore);

    // Check if evaluation already exists
    const existingEvaluation = await Evaluation.findOne({
      student: studentId,
      subject: subjectId,
      evaluator: req.user._id
    });

    let evaluation;
    if (existingEvaluation) {
      // Update existing evaluation
      existingEvaluation.measures = measures;
      existingEvaluation.totalScore = totalScore;
      existingEvaluation.grade = grade;
      existingEvaluation.overallComments = overallComments || '';
      existingEvaluation.status = 'submitted';
      existingEvaluation.submittedAt = new Date();
      
      evaluation = await existingEvaluation.save();
    } else {
      // Create new evaluation
      evaluation = await Evaluation.create({
        student: studentId,
        subject: subjectId,
        evaluator: req.user._id,
        measures,
        totalScore,
        grade,
        overallComments: overallComments || '',
        status: 'submitted',
        submittedAt: new Date()
      });
    }

    // Update or create evaluation result
    await updateEvaluationResult(studentId, subjectId);

    await evaluation.populate('student', 'sapId name email projectTitle');
    await evaluation.populate('evaluator', 'name email');

    res.status(201).json(evaluation);
  })
);

// @desc    Get evaluations by teacher for a subject
// @route   GET /api/teacher/evaluations/:subjectId
// @access  Teacher
router.get(
  "/evaluations/:subjectId",
  protect,
  teacher,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const evaluations = await Evaluation.find({
      subject: req.params.subjectId,
      evaluator: req.user._id
    })
      .populate('student', 'sapId name email projectTitle')
      .sort({ createdAt: -1 });

    res.json(evaluations);
  })
);

// @desc    Get evaluation results for a subject
// @route   GET /api/teacher/results/:subjectId
// @access  Teacher
router.get(
  "/results/:subjectId",
  protect,
  teacher,
  canAccessSubject,
  asyncHandler(async (req, res) => {
    const results = await EvaluationResult.find({ subject: req.params.subjectId })
      .populate('student', 'sapId name email projectTitle')
      .populate('evaluations.evaluator', 'name email')
      .sort({ 'student.name': 1 });

    res.json(results);
  })
);

// Helper function to update evaluation results
async function updateEvaluationResult(studentId, subjectId) {
  const evaluations = await Evaluation.find({
    student: studentId,
    subject: subjectId,
    status: 'submitted'
  }).populate('evaluator', 'name email');

  if (evaluations.length === 0) return;

  const averageScore = evaluations.reduce((sum, e) => sum + e.totalScore, 0) / evaluations.length;
  
  // Calculate final grade based on average
  const calculateGrade = (score) => {
    if (score >= 97) return 'A+';
    if (score >= 93) return 'A';
    if (score >= 90) return 'A-';
    if (score >= 87) return 'B+';
    if (score >= 83) return 'B';
    if (score >= 80) return 'B-';
    if (score >= 77) return 'C+';
    if (score >= 73) return 'C';
    if (score >= 70) return 'C-';
    if (score >= 60) return 'D';
    return 'F';
  };

  const finalGrade = calculateGrade(averageScore);

  const evaluationData = evaluations.map(e => ({
    evaluator: e.evaluator._id,
    evaluation: e._id,
    totalScore: e.totalScore,
    grade: e.grade
  }));

  await EvaluationResult.findOneAndUpdate(
    { student: studentId, subject: subjectId },
    {
      student: studentId,
      subject: subjectId,
      evaluations: evaluationData,
      averageScore,
      finalGrade,
      status: 'completed',
      completedAt: new Date()
    },
    { upsert: true, new: true }
  );
}

export default router;
