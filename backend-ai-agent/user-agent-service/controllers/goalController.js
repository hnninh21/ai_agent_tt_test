const StudyGoal = require('../models/StudyGoal');
const Schedule = require('../models/Schedule');

exports.createGoal = async (req, res) => {
  try {
    const goal = await StudyGoal.create({
      ...req.body,
      userId: req.user.userId
    });
    res.status(201).json(goal);
  } catch (err) {
    console.error('❌ Lỗi tạo goal:', err.message);
    res.status(500).json({ error: 'Không thể tạo mục tiêu học tập' });
  }
};

exports.getGoals = async (req, res) => {
  try {
    const goals = await StudyGoal.find({ userId: req.user.userId });
    res.json(goals);
  } catch (err) {
    console.error('❌ Lỗi lấy danh sách goals:', err.message);
    res.status(500).json({ error: 'Không thể lấy danh sách mục tiêu học tập' });
  }
};

exports.getSubjectsFromSchedule = async (req, res) => {
  try {
    console.log('📥 [DEBUG] req.user:', req.user);

    const schedules = await Schedule.find({ userId: req.user.userId });
    console.log('📚 [DEBUG] Schedules:', schedules);

    const subjects = [...new Set(
      schedules.map(s => s.subject).filter(subject => typeof subject === 'string' && subject.trim() !== '')
    )];

    console.log('🎯 [DEBUG] Subjects:', subjects);
    res.json(subjects);
  } catch (err) {
    console.error('❌ Lỗi lấy môn học từ lịch học:', err.message);
    res.status(500).json({ error: 'Không thể lấy danh sách môn học' });
  }
};
