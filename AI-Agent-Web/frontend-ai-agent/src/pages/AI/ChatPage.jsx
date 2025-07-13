import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from '../../api/axiosClient';

export default function ChatPage() {
  const { state } = useLocation();
  const planContext = state?.planContext;

  const [messages, setMessages] = useState([
    { sender: 'ai', text: `Chào bạn! Mình là trợ lý học tập AI. Bạn đang học 📘 ${planContext?.subject || ''}. Hãy đặt câu hỏi nếu cần hỗ trợ nhé!` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await axios.post('/ai/qa', {
        message: input,
        planContext: {
          subject: planContext.subject,
          goalDescription: planContext.goalDescription,
          suggestedResources: planContext.suggestedResources || ''
        }
      });

      const aiReply = res.data.answer || 'Mình chưa hiểu rõ câu hỏi, bạn có thể diễn đạt lại không?';
      setMessages(prev => [...prev, { sender: 'ai', text: aiReply }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'ai', text: '❌ Lỗi khi gửi yêu cầu đến AI.' }]);
    } finally {
      setLoading(false);
      setInput('');
    }
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h2>💬 Học với AI: {planContext?.subject}</h2>
      <p><strong>Mục tiêu:</strong> {planContext?.goalDescription}</p>

      <div style={{ border: '1px solid #ccc', padding: '1rem', height: '300px', overflowY: 'auto', marginBottom: '1rem' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ textAlign: msg.sender === 'user' ? 'right' : 'left', marginBottom: '0.5rem' }}>
            <span style={{
              display: 'inline-block',
              background: msg.sender === 'user' ? '#dcf8c6' : '#f1f0f0',
              padding: '0.5rem',
              borderRadius: '10px',
              maxWidth: '80%'
            }}>
              {msg.text}
            </span>
          </div>
        ))}
        {loading && <div><em>AI đang trả lời...</em></div>}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          placeholder="Nhập câu hỏi..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          style={{ flex: 1, padding: '0.5rem' }}
        />
        <button onClick={handleSend} disabled={loading}>Gửi</button>
      </div>
    </div>
  );
}
