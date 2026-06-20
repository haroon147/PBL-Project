import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  sapId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  projectTitle: {
    type: String,
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'evaluated', 'completed'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Index for efficient queries
studentSchema.index({ subject: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;