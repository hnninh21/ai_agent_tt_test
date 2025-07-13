import { useEffect, useState } from 'react';
import axios from '../../api/axiosClient';

export default function ProfilePage() {
  const [profile, setProfile] = useState({ name: '', age: '', grade: '' });
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/user/profile');
      setProfile(res.data || {});
      setLoading(false);
    } catch {
      alert('Không lấy được hồ sơ');
    }
  };

  const handleUpdate = async () => {
    try {
      await axios.put('/user/profile', profile);
      alert('Cập nhật thành công!');
    } catch {
      alert('Cập nhật thất bại!');
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) return <div>Đang tải hồ sơ...</div>;

  return (
    <div>
      <h2>Hồ sơ cá nhân</h2>
      <input
        value={profile.name || ''}
        onChange={e => setProfile({ ...profile, name: e.target.value })}
        placeholder="Họ tên"
      />
      <input
        type="number"
        value={profile.age || ''}
        onChange={e => setProfile({ ...profile, age: e.target.value })}
        placeholder="Tuổi"
      />
      <input
        value={profile.grade || ''}
        onChange={e => setProfile({ ...profile, grade: e.target.value })}
        placeholder="Lớp/Khối"
      />
      <button onClick={handleUpdate}>Cập nhật</button>
    </div>
  );
}
