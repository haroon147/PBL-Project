import mongoose from 'mongoose';

const evaluationMeasureSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  percentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  }
}, {
  timestamps: true
});

const EvaluationMeasure = mongoose.model('EvaluationMeasure', evaluationMeasureSchema);

export default EvaluationMeasure;