import { useState } from 'react';
import axios from '../../api/axiosClient';

export default function FeedbackPage() {
  const [subject, setSubject] = useState('');
  const [goal, setGoal] = useState('');
  const [suggestions, setSuggestions] = useState('');

  const [feedback, setFeedback] = useState('');
  const [emotion, setEmotion] = useState('');

  // Gợi ý bài học từ AI
  const handleSuggest = async () => {
    try {
      const res = await axios.post('/ai/suggest', { subject, goal });
      setSuggestions(res.data.suggestions || 'Không có gợi ý');
    } catch {
      alert('Lỗi khi gọi AI suggest');
    }
  };

  // Phân tích cảm xúc từ feedback
  const handleAnalyze = async () => {
    try {
      const res = await axios.post('/emotion/analyze', { text: feedback });
      setEmotion(res.data.emotion || 'Không rõ');
    } catch {
      alert('Lỗi khi phân tích cảm xúc');
    }
  };

  return (
    <div>
      <h2>📚 Gợi ý tài liệu học tập (G)</h2>
      <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Môn học" />
      <input value={goal} onChange={e => setGoal(e.target.value)} placeholder="Mục tiêu học tập" />
      <button onClick={handleSuggest}>Gợi ý</button>
      <pre>{suggestions}</pre>

      <hr />

      <h2>🗣 Feedback và 😶‍🌫️ Phân tích cảm xúc (F + I)</h2>
      <textarea
        rows="5"
        value={feedback}
        onChange={e => setFeedback(e.target.value)}
        placeholder="Viết cảm nhận sau khi học..."
      />
      <button onClick={handleAnalyze}>Phân tích cảm xúc</button>
      {emotion && <p>👉 Cảm xúc của bạn: <strong>{emotion}</strong></p>}
    </div>
  );
}
