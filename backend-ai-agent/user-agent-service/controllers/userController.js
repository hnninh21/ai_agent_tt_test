const UserProfile = require('../models/UserProfile');

exports.getProfile = async (req, res) => {
  const profile = await UserProfile.findOne({ userId: req.user.userId });
  res.json(profile);
};

exports.updateProfile = async (req, res) => {
  const updated = await UserProfile.findOneAndUpdate(
    { userId: req.user.userId },
    req.body,
    { new: true, upsert: true }
  );
  res.json(updated);
};
