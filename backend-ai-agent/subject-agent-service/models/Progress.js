const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true,
  },
  chapterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter',
  },
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  knowledgeGaps: [{
    type: String,
  }],
  updatedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: { updatedAt: 'updatedAt' },
});

module.exports = mongoose.model('Progress', ProgressSchema);