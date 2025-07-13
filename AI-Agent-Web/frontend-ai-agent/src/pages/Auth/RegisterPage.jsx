import React, { useState } from 'react';
import axios from '../../api/axiosClient';
import { useNavigate } from 'react-router-dom';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    age: '',
    grade: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      // Đăng ký người dùng
      const registerResponse = await axios.post('/auth/register', {
        email: formData.email,
        password: formData.password
      });
      const { userId, token } = registerResponse.data;

      // Lưu token vào localStorage để sử dụng cho các yêu cầu tiếp theo
      localStorage.setItem('token', token);

      // Tạo hồ sơ người dùng
      await axios.put('/users/profile', {
        userId,
        name: formData.name,
        age: parseInt(formData.age),
        grade: formData.grade
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess('Đăng ký và tạo hồ sơ thành công!');
      setError('');
      navigate('/dashboard/profile');
    } catch (err) {
      setError(err.response?.data?.error || 'Đăng ký thất bại');
      setSuccess('');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold mb-6 text-center">Đăng Ký</h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      {success && <p className="text-green-500 mb-4">{success}</p>}
      <form onSubmit={handleRegister}>
        <div className="mb-4">
          <label className="block text-gray-700">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Email"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Mật Khẩu</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Mật khẩu"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Họ Tên</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Họ Tên"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Tuổi</label>
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Tuổi"
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-700">Lớp</label>
          <input
            type="text"
            name="grade"
            value={formData.grade}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            placeholder="Lớp"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Đăng Ký
        </button>
      </form>
    </div>
  );
}