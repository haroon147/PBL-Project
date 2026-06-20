import mongoose from 'mongoose';

const evaluationSchema = new mongoose.Schema({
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
  evaluator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  measures: [
    {
      measure: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EvaluationMeasure',
        required: true
      },
      score: {
        type: Number,
        required: true,
        min: 0
      },
      maxScore: {
        type: Number,
        required: true,
        min: 0
      },
      comments: {
        type: String,
        default: ''
      }
    }
  ],
  totalScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  grade: {
    type: String,
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'],
    required: true
  },
  overallComments: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'submitted', 'reviewed'],
    default: 'draft'
  },
  submittedAt: {
    type: Date
  },
  reviewedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Compound index to ensure one evaluation per student per evaluator per subject
evaluationSchema.index({ student: 1, subject: 1, evaluator: 1 }, { unique: true });

// Index for efficient queries
evaluationSchema.index({ subject: 1 });
evaluationSchema.index({ evaluator: 1 });
evaluationSchema.index({ student: 1 });

const Evaluation = mongoose.model('Evaluation', evaluationSchema);

export default Evaluation;