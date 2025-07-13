import React from 'react';

const AdminDashboard = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Thống kê</h1>
      <div className="mb-4">
        <h2 className="text-xl mb-2">Số lượng người dùng</h2>
        <p className="text-gray-600">Biểu đồ số lượng người dùng sẽ được hiển thị tại đây</p>
      </div>
      <div className="mb-4">
        <h2 className="text-xl mb-2">Môn học phổ biến</h2>
        <p className="text-gray-600">Biểu đồ môn học phổ biến sẽ được hiển thị tại đây</p>
      </div>
      <div>
        <h2 className="text-xl mb-2">Tiến độ học</h2>
        <p className="text-gray-600">Biểu đồ tiến độ học sẽ được hiển thị tại đây</p>
      </div>
    </div>
  );
};

export default AdminDashboard;