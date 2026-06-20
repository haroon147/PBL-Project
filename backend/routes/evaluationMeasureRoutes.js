import express from "express";
import asyncHandler from "express-async-handler";
import EvaluationMeasure from "../models/evaluationMeasureModel.js";
import Subject from "../models/subjectModel.js";
import { protect, teacher } from "../middleware/authMiddleware.js";

const router = express.Router();

// @desc    Create evaluation measures for a subject (replaces existing ones)
// @route   POST /api/evaluation-measures/subject/:subjectId
// @access  Subject creator/Admin
router.post(
  "/subject/:subjectId",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const { measures } = req.body;
    const subjectId = req.params.subjectId;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      res.status(404);
      throw new Error("Subject not found");
    }

    const isCreator = subject.createdBy.toString() === req.user._id.toString();
    if (!isCreator && req.user.role !== 'admin') {
      res.status(403);
      throw new Error("Only the subject creator can set evaluation measures");
    }

    // Delete existing measures for this subject
    await EvaluationMeasure.deleteMany({ subject: subjectId });

    // Create new measures
    const createdMeasures = [];
    for (const measure of measures) {
      const newMeasure = await EvaluationMeasure.create({
        name: measure.name,
        description: measure.description,
        percentage: measure.percentage,
        subject: subjectId,
      });
      createdMeasures.push(newMeasure);
    }

    res.status(201).json(createdMeasures);
  })
);

// @desc    Get evaluation measures by subject
// @route   GET /api/evaluation-measures/subject/:subjectId
// @access  Teacher/Admin
router.get(
  "/subject/:subjectId",
  protect,
  teacher,
  asyncHandler(async (req, res) => {
    const measures = await EvaluationMeasure.find({
      subject: req.params.subjectId,
    });
    res.json(measures);
  })
);

export default router;
