import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosClient';
import { FaBook, FaClock, FaCalendarAlt, FaLightbulb, FaComments } from 'react-icons/fa';

export default function PlanPage() {
  const [plansGrouped, setPlansGrouped] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allGoals, setAllGoals] = useState([]);
  const [selectedGoals, setSelectedGoals] = useState(new Set());
  const [expandedGroups, setExpandedGroups] = useState({});
  const navigate = useNavigate();

  const generatePlan = async () => {
    setLoading(true);
    try {
      const goals = Array.from(selectedGoals).filter(g => typeof g === 'string' && g.trim() !== '');
      if (goals.length === 0) {
        alert('Vui lòng chọn ít nhất một mục tiêu!');
        setLoading(false);
        return;
      }

      const schedulesRes = await axios.get('/users/schedules');
      const selectedGoalObjects = allGoals.filter(g => goals.includes(g.goalDescription));

      const schedule = (schedulesRes.data || []).filter(s =>
        selectedGoalObjects.some(g => g.subject === s.subject)
      ).map(s => ({
        date: s.date,
        timeSlot: s.timeSlot || s.timeRange || '08:00 - 09:00',
        subject: s.subject
      }));

      const genRes = await axios.post('/plan/generate', { goals, schedule });
      await fetchPlan();
    } catch (err) {
      console.error(err);
      alert('Không tạo được kế hoạch!');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlan = async () => {
    try {
      const res = await axios.get('/plan');
      const rawPlans = res.data || [];

      const grouped = {};
      rawPlans.forEach(p => {
        const key = new Date(p.generatedAt).toLocaleString();
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(p);
      });

      const sorted = Object.entries(grouped)
        .sort((a, b) => new Date(b[0]) - new Date(a[0]));

      setPlansGrouped(sorted);
    } catch {
      alert('Không tải được kế hoạch!');
    }
  };

  useEffect(() => {
    fetchPlan();
    axios.get('/users/goals').then(res => {
      const filtered = (res.data || []).filter(g => g && g.goalDescription);
      setAllGoals(filtered);
    });
  }, []);

  const handleStudyWithAI = (item) => {
    navigate('/chat', { state: { planContext: item } });
  };

  const toggleGroup = (timestamp) => {
    setExpandedGroups(prev => ({
      ...prev,
      [timestamp]: !prev[timestamp]
    }));
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial' }}>
      <h2 style={{ color: '#2c3e50' }}>🧠 Kế hoạch học tập</h2>

      <h3 style={{ marginTop: '1.5rem' }}>🎯 Chọn mục tiêu muốn tạo kế hoạch:</h3>
      <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
        {allGoals.length === 0 && <li>⚠️ Chưa có mục tiêu nào</li>}
        {allGoals.map((g, idx) => (
          <li key={g._id || idx} style={{ marginBottom: '6px' }}>
            <label>
              <input
                type="checkbox"
                checked={selectedGoals.has(g.goalDescription)}
                onChange={(e) => {
                  const updated = new Set(selectedGoals);
                  if (e.target.checked) {
                    updated.add(g.goalDescription);
                  } else {
                    updated.delete(g.goalDescription);
                  }
                  setSelectedGoals(updated);
                }}
              />
              <span style={{ marginLeft: 8 }}>📘 <strong>{g.subject}</strong> – 🎯 {g.goalDescription}</span>
            </label>
          </li>
        ))}
      </ul>

      <button
        onClick={generatePlan}
        disabled={loading}
        style={{
          marginTop: '1rem',
          padding: '8px 16px',
          backgroundColor: '#3498db',
          color: '#fff',
          border: 'none',
          borderRadius: 5,
          cursor: 'pointer'
        }}
      >
        {loading ? '⏳ Đang tạo...' : '📋 Tạo kế hoạch từ mục tiêu đã chọn'}
      </button>

      <h3 style={{ marginTop: '2rem' }}>📚 Các đợt kế hoạch đã tạo</h3>
      {plansGrouped.length === 0 ? (
        <p>⚠️ Chưa có kế hoạch nào</p>
      ) : (
        plansGrouped.map(([generatedAt, items], idx) => (
          <div key={idx} style={{ marginBottom: '1.5rem' }}>
            <div
              onClick={() => toggleGroup(generatedAt)}
              style={{
                background: '#ecf0f1',
                padding: '10px 12px',
                cursor: 'pointer',
                fontWeight: 'bold',
                borderRadius: 4
              }}
            >
              📅 Đợt tạo: {generatedAt} {expandedGroups[generatedAt] ? '🔽' : '▶️'}
            </div>
            {expandedGroups[generatedAt] && (
              <div style={{ marginTop: 8, paddingLeft: 12 }}>
                {items.map((item, index) => (
                  <div key={index} style={{
                    background: '#f9f9f9',
                    padding: '1rem',
                    borderRadius: 8,
                    marginBottom: '1rem',
                    border: '1px solid #ddd'
                  }}>
                    <div><FaCalendarAlt /> <strong>{item.date}</strong></div>
                    <div><FaClock /> {item.timeRange || 'Chưa có giờ cụ thể'}</div>
                    <div><FaBook /> {item.subject}</div>
                    <div><FaLightbulb /> {item.goalDescription}</div>
                    {item.suggestedResources && (
                      <div style={{ marginTop: 8 }}>
                        <em>📚 Gợi ý từ AI:</em>
                        <pre style={{
                          whiteSpace: 'pre-wrap',
                          background: '#fff',
                          padding: '0.5rem',
                          borderRadius: '4px',
                          border: '1px dashed #aaa'
                        }}>
                          {item.suggestedResources}
                        </pre>
                      </div>
                    )}
                    <button
                      onClick={() => handleStudyWithAI(item)}
                      style={{
                        marginTop: 8,
                        padding: '6px 10px',
                        backgroundColor: '#2ecc71',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                      <FaComments /> Học với AI
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
