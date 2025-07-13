const mongoose = require('mongoose');

const ScheduleSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  timeSlot: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  }
}, {
  timestamps: true // ✅ Tự động có createdAt, updatedAt
});

module.exports = mongoose.model('Schedule', ScheduleSchema);
