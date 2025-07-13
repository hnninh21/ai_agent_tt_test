import { useEffect, useState } from 'react';
import axios from '../../api/axiosClient';

export default function GoalsPage() {
  const [goalList, setGoalList] = useState([]);
  const [scheduleList, setScheduleList] = useState([]);
  const [activeKey, setActiveKey] = useState(null);
  const [form, setForm] = useState({
    goalDescription: '',
    priority: 'medium',
    deadline: ''
  });

  const fetchGoals = async () => {
    try {
      const res = await axios.get('/users/goals');
      setGoalList(res.data || []);
    } catch {
      alert('Lỗi khi tải mục tiêu');
    }
  };

  const fetchSchedule = async () => {
    try {
      const res = await axios.get('/users/schedules');
      setScheduleList(res.data || []);
    } catch {
      alert('Lỗi khi tải thời khóa biểu');
    }
  };

  useEffect(() => {
    fetchGoals();
    fetchSchedule();
  }, []);

  const generateKey = (item) => `${item.subject}|${item.date}|${item.timeSlot}`;

  const handleClickSetGoal = (item) => {
    setActiveKey(generateKey(item));
    setForm({
      goalDescription: '',
      priority: 'medium',
      deadline: ''
    });
  };

  const handleSubmit = async (item) => {
    if (!form.goalDescription || !form.deadline) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    try {
      await axios.post('/users/goals', {
        subject: item.subject,
        date: item.date,
        timeSlot: item.timeSlot,
        ...form
      });
      alert('✅ Đã thêm mục tiêu!');
      setActiveKey(null);
      fetchGoals(); // Tự động cập nhật lại danh sách sau khi thêm
    } catch {
      alert('❌ Không thêm được mục tiêu');
    }
  };

  // Kết hợp lịch học và mục tiêu tương ứng
  const mergedList = scheduleList.map((item) => {
    const matchedGoals = goalList.filter(g =>
      g.subject === item.subject &&
      g.date === item.date &&
      (g.timeSlot || g.timeRange) === (item.timeSlot || item.timeRange)
    );
    return {
      ...item,
      goals: matchedGoals
    };
  });

  // Gom theo ngày
  const groupByDate = mergedList.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {});

  const getDayOfWeek = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'long' }); // eg: "Tuesday"
  };

  return (
    <div>
      <h2>🎯 Mục tiêu học tập theo lịch học</h2>

      {Object.keys(groupByDate).sort().map((date, idx) => (
        <div key={idx} style={{ marginBottom: '2rem' }}>
          <h3>📅 {getDayOfWeek(date)} – {date}</h3>
          <ul>
            {groupByDate[date].map((item, i) => {
              const itemKey = generateKey(item);

              return (
                <li key={i} style={{ marginBottom: '1rem' }}>
                  <strong>📘 {item.subject}</strong> – 🕒 {item.timeSlot}

                  {item.goals.length > 0 && (
                    <ul style={{ marginLeft: '1rem', marginTop: '0.5rem' }}>
                      {item.goals.map((g, j) => (
                        <li key={j}>
                          🎯 {g.goalDescription} ({g.priority}) – 🗓️ {g.deadline ? new Date(g.deadline).toLocaleDateString() : 'Chưa đặt'}
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeKey === itemKey ? (
                    <div style={{ marginTop: '8px', paddingLeft: '1rem' }}>
                      <input
                        value={form.goalDescription}
                        onChange={e => setForm({ ...form, goalDescription: e.target.value })}
                        placeholder="Nội dung mục tiêu"
                      />
                      <select
                        value={form.priority}
                        onChange={e => setForm({ ...form, priority: e.target.value })}
                      >
                        <option value="high">Cao</option>
                        <option value="medium">Trung bình</option>
                        <option value="low">Thấp</option>
                      </select>
                      <input
                        type="date"
                        value={form.deadline}
                        onChange={e => setForm({ ...form, deadline: e.target.value })}
                      />
                      <button onClick={() => handleSubmit(item)}>💾 Lưu</button>
                      <button onClick={() => setActiveKey(null)} style={{ marginLeft: 4 }}>❌ Hủy</button>
                    </div>
                  ) : (
                    <button onClick={() => handleClickSetGoal(item)} style={{ marginTop: 4 }}>
                      ➕ Đặt mục tiêu
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
