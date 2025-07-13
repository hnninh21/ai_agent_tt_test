import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosClient';

function getWeekLabel(dateStr) {
  const date = new Date(dateStr);
  const onejan = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date - onejan) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((days + onejan.getDay() + 1) / 7);
  return `Tuần ${week} năm ${date.getFullYear()}`;
}

function getWeekdayName(dateStr) {
  const weekdays = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const date = new Date(dateStr);
  return weekdays[date.getDay()];
}

export default function SchedulePage() {
  const [scheduleList, setScheduleList] = useState([]);
  const [form, setForm] = useState({ date: '', timeSlot: '', subject: '' });
  const navigate = useNavigate();

  const fetchSchedules = async () => {
    try {
      const res = await axios.get('/users/schedules');
      setScheduleList(res.data || []);
    } catch {
      alert('Lỗi khi tải thời khóa biểu');
    }
  };

  const handleSubmit = async () => {
    if (!form.date || !form.timeSlot || !form.subject) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    try {
      await axios.post('/users/schedules', form);
      alert('✅ Đã thêm tiết học!');
      setForm({ date: '', timeSlot: '', subject: '' });
      fetchSchedules();
    } catch {
      alert('❌ Không thêm được');
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const scheduleByWeek = scheduleList.reduce((acc, item) => {
    const week = getWeekLabel(item.date);
    if (!acc[week]) acc[week] = {};
    if (!acc[week][item.date]) acc[week][item.date] = [];
    acc[week][item.date].push(item);
    return acc;
  }, {});

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📅 Thời khóa biểu</h2>
        <button onClick={() => navigate('/dashboard/goals')}>🎯 Xem mục tiêu</button>
      </div>

      <div style={{ marginBottom: '1rem' }}>
        <input
          type="date"
          value={form.date}
          onChange={e => setForm({ ...form, date: e.target.value })}
        />
        <input
          value={form.timeSlot}
          onChange={e => setForm({ ...form, timeSlot: e.target.value })}
          placeholder="Giờ học (vd: 08:00 - 09:00)"
        />
        <input
          value={form.subject}
          onChange={e => setForm({ ...form, subject: e.target.value })}
          placeholder="Môn học"
        />
        <button onClick={handleSubmit}>➕ Thêm tiết học</button>
      </div>

      {Object.keys(scheduleByWeek).length === 0 && <p>⚠️ Chưa có lịch học nào.</p>}

      {Object.entries(scheduleByWeek).map(([week, days]) => (
        <div key={week} style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
          <h3>📆 {week}</h3>
          {Object.entries(days)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .map(([date, items]) => (
              <div key={date} style={{ marginLeft: '1rem', marginBottom: '1rem' }}>
                <strong>📅 {getWeekdayName(date)} ({new Date(date).toLocaleDateString('vi-VN')})</strong>
                <ul>
                  {items.map((item, index) => (
                    <li key={index}>
                      🕒 {item.timeSlot} – 📘 {item.subject}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      ))}
    </div>
  );
}
