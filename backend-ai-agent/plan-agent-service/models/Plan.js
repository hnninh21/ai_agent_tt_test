const mongoose = require('mongoose');

const PlanSchema = new mongoose.Schema({
  userId: String,
  date: String,
  subject: String,
  goalDescription: String,
  suggestedResources: String,
  timeRange: String,
  type: String,
  generatedAt: {
    type: Date,
    default: Date.now // 🆕 Tự động lưu thời điểm tạo kế hoạch
  }
});

module.exports = mongoose.model('Plan', PlanSchema);
