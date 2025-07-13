const mongoose = require('mongoose');

const SubmissionSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  exerciseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true,
  },
  answer: {
    type: String,
  },
  fileUrl: {
    type: String,
  },
  fileType: {
    type: String,
    enum: ['doc', 'docx', 'pdf', 'txt'],
  },
  score: {
    type: Number,
    min: 0,
    max: 10,
  },
  feedback: {
    type: String,
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Submission', SubmissionSchema);