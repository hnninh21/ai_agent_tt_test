const mongoose = require('mongoose');

const UserProfileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: String,
  age: Number,
  grade: String
});

module.exports = mongoose.model('UserProfile', UserProfileSchema);
