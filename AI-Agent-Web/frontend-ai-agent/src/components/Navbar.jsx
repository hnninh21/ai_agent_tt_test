import { Link } from 'react-router-dom';
import jwtDecode from 'jwt-decode';

export default function Navbar() {
  const token = localStorage.getItem('token');
  let isAdmin = false;
  if (token) {
    try {
      const decoded = jwtDecode(token);
      isAdmin = decoded.role === 'admin';
    } catch (error) {
      console.error('Invalid token');
    }
  }

  return (
    <nav className="bg-blue-600 p-4">
      <ul className="flex space-x-4 text-white">
        <li><Link to="/dashboard/profile" className="hover:underline">Hồ sơ</Link></li>
        <li><Link to="/dashboard/goals" className="hover:underline">Mục tiêu</Link></li>
        <li><Link to="/dashboard/schedule" className="hover:underline">Thời khóa biểu</Link></li>
        <li><Link to="/dashboard/plan" className="hover:underline">Kế hoạch</Link></li>
        <li><Link to="/subjects" className="hover:underline">Môn học</Link></li>
        <li><Link to="/exercises" className="hover:underline">Bài tập</Link></li>
        {isAdmin && (
          <li><Link to="/admin" className="hover:underline">Thống kê</Link></li>
        )}
        <li>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              window.location.href = '/login';
            }}
            className="hover:underline"
          >
            Đăng xuất
          </button>
        </li>
      </ul>
    </nav>
  );
}