const mongoose = require('mongoose');

const StudyGoalSchema = new mongoose.Schema({
  userId: String,
  subject: String,
  goalDescription: String,
  priority: { type: String, enum: ['high', 'medium', 'low'] },
  deadline: Date
});

module.exports = mongoose.model('StudyGoal', StudyGoalSchema);
