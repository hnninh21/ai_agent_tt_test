import { useState } from 'react';
import axios from '../../api/axiosClient';
import { useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      alert('Đăng nhập thành công!');
      navigate('/dashboard/profile'); // sẽ tạo sau
    } catch {
      alert('Đăng nhập thất bại!');
    }
  };

  return (
    <div>
      <h2>Đăng nhập</h2>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Mật khẩu" />
      <button onClick={handleLogin}>Đăng nhập</button>
    </div>
  );
}
