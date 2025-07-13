const Schedule = require('../models/Schedule');

exports.createSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.create({ ...req.body, userId: req.user.userId });
    res.status(201).json(schedule);
  } catch (err) {
    console.error('❌ Lỗi khi tạo lịch học:', err);
    res.status(500).json({ error: 'Tạo lịch học thất bại' });
  }
};

exports.getSchedules = async (req, res) => {
  try {
    const schedules = await Schedule.find({ userId: req.user.userId });
    res.json(schedules);
  } catch (err) {
    console.error('❌ Lỗi khi lấy lịch học:', err);
    res.status(500).json({ error: 'Không thể lấy danh sách lịch học' });
  }
};

exports.getSubjectsFromSchedule = async (req, res) => {
  try {
    const schedules = await Schedule.find({ userId: req.user.userId });
    const subjects = [...new Set(schedules.map(s => s.subject))];
    res.json(subjects);
  } catch (err) {
    console.error('❌ Lỗi khi lấy danh sách môn học:', err);
    res.status(500).json({ error: 'Không thể lấy môn học' });
  }
};
