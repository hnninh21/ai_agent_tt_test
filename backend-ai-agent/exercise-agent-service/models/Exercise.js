const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true,
  },
  chapterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chapter',
  },
  question: {
    type: String,
    required: true,
  },
  correctAnswer: {
    type: String,
  },
  options: {
    type: [String], // Mảng lưu các phương án lựa chọn cho trắc nghiệm
    default: [],
  },
  type: {
    type: String,
    enum: ['multiple-choice', 'essay'],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Exercise', ExerciseSchema);