import express from 'express';
import asyncHandler from 'express-async-handler';
import Subject from '../models/subjectModel.js';
import Student from '../models/studentModel.js';
import Evaluation from '../models/evaluationModel.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Get reports for all subjects
// @route   GET /api/reports
// @access  Admin
router.get('/', protect, admin, asyncHandler(async (req, res) => {
  // Get all subjects with their creator (treated as the owning teacher)
  const subjects = await Subject.find().populate('createdBy', 'name');

  const reports = [];

  for (const subject of subjects) {
    // Get total students for this subject
    const totalStudents = await Student.countDocuments({ subject: subject._id });

    // Get evaluations for this subject
    const evaluations = await Evaluation.find({ subject: subject._id });
    const evaluatedStudents = evaluations.length;

    // Calculate average score if there are evaluations
    let averageScore = 0;
    if (evaluatedStudents > 0) {
      const totalScores = evaluations.reduce((sum, eva) => sum + eva.totalScore, 0);
      averageScore = totalScores / evaluatedStudents;
    }

    // Calculate grade distribution
    const gradeDistribution = {
      A: 0,
      B: 0,
      C: 0,
      D: 0,
      F: 0
    };

    for (const evaluation of evaluations) {
      if (evaluation.totalScore >= 90) {
        gradeDistribution.A++;
      } else if (evaluation.totalScore >= 80) {
        gradeDistribution.B++;
      } else if (evaluation.totalScore >= 70) {
        gradeDistribution.C++;
      } else if (evaluation.totalScore >= 60) {
        gradeDistribution.D++;
      } else {
        gradeDistribution.F++;
      }
    }

    reports.push({
      subject: {
        _id: subject._id,
        name: subject.name
      },
      teacher: {
        _id: subject.createdBy?._id,
        name: subject.createdBy?.name || 'Unknown'
      },
      totalStudents,
      evaluatedStudents,
      averageScore,
      gradeDistribution
    });
  }

  res.json(reports);
}));

export default router;