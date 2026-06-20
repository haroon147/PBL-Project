import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTeachers: [{
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    evaluationStartDate: {
      type: Date,
      required: true
    },
    evaluationEndDate: {
      type: Date,
      required: true
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'archived'],
    default: 'draft'
  }
}, {
  timestamps: true
});

// Index for efficient queries
subjectSchema.index({ createdBy: 1 });
subjectSchema.index({ 'assignedTeachers.teacher': 1 });

const Subject = mongoose.model('Subject', subjectSchema);

export default Subject;