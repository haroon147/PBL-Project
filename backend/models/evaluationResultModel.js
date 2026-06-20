import mongoose from 'mongoose';

const evaluationResultSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  evaluations: [{
    evaluator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    evaluation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evaluation',
      required: true
    },
    totalScore: {
      type: Number,
      required: true
    },
    grade: {
      type: String,
      required: true
    }
  }],
  averageScore: {
    type: Number,
    required: true
  },
  finalGrade: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending'
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to ensure one result per student per subject
evaluationResultSchema.index({ student: 1, subject: 1 }, { unique: true });

// Index for efficient queries
evaluationResultSchema.index({ subject: 1 });
evaluationResultSchema.index({ student: 1 });

const EvaluationResult = mongoose.model('EvaluationResult', evaluationResultSchema);

export default EvaluationResult;
