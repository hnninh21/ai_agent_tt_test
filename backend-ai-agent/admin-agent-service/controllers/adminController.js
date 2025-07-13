exports.getUserStats = async (req, res) => {
  try {
    const { userCollection } = req.app.locals;
    const userCount = await userCollection.countDocuments();
    res.json({ userCount });
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy thống kê người dùng', detail: err.message });
  }
};

exports.getSubjectStats = async (req, res) => {
  try {
    const { progressCollection, subjectCollection } = req.app.locals;
    const topSubjects = await progressCollection.aggregate([
      { $group: { _id: '$subjectId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]).toArray();

    const subjectIds = topSubjects.map(s => s._id);
    const subjects = await subjectCollection.find({ _id: { $in: subjectIds } }).toArray();

    const stats = topSubjects.map(ts => {
      const subject = subjects.find(sub => sub._id.equals(ts._id));
      return { subjectId: ts._id, name: subject ? subject.name : 'Không xác định', count: ts.count };
    });

    res.json({ topSubjects: stats });
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy thống kê môn học', detail: err.message });
  }
};

exports.getProgressStats = async (req, res) => {
  try {
    const { progressCollection } = req.app.locals;
    const stats = await progressCollection.aggregate([
      { $group: { _id: null, averageCompletion: { $avg: '$completionPercentage' } } }
    ]).toArray();
    const averageCompletion = stats[0] ? stats[0].averageCompletion : 0;
    res.json({ averageCompletion });
  } catch (err) {
    res.status(500).json({ error: 'Không thể lấy thống kê tiến độ', detail: err.message });
  }
};