import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const SubjectsPage = () => {
  const { register, handleSubmit, reset } = useForm();
  const [subjects, setSubjects] = useState([]);
  const [files, setFiles] = useState([]);

  const fetchSubjects = useCallback(async () => {
    try {
      const response = await axios.get('/api/subjects');
      setSubjects(response.data);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách môn học:', error);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const onDrop = useCallback(acceptedFiles => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const onSubmit = async data => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('startDate', data.startDate);
    formData.append('endDate', data.endDate);
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      await axios.post('/api/subjects', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      fetchSubjects();
      setFiles([]);
      reset();
      alert('Thêm môn học thành công');
    } catch (error) {
      console.error('Lỗi khi thêm môn học:', error);
      alert('Thêm môn học thất bại');
    }
  };

  const createRoadmap = async subjectId => {
    try {
      const response = await axios.post(`/api/subjects/${subjectId}/roadmap`);
      console.log('Lộ trình học:', response.data);
      alert('Tạo lộ trình học thành công');
    } catch (error) {
      console.error('Lỗi khi tạo lộ trình:', error);
      alert('Tạo lộ trình thất bại');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Môn học</h1>
      <div className="mb-4">
        <h2 className="text-xl mb-2">Thêm môn học</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <input
            {...register('name')}
            placeholder="Tên môn học"
            className="border p-2 w-full"
            required
          />
          <input
            {...register('startDate')}
            type="date"
            className="border p-2 w-full"
            required
          />
          <input
            {...register('endDate')}
            type="date"
            className="border p-2 w-full"
            required
          />
          <div {...getRootProps()} className="border-dashed border-2 p-4">
            <input {...getInputProps()} />
            <p>Kéo thả file vào đây, hoặc click để chọn file</p>
          </div>
          <button type="submit" className="bg-blue-500 text-white p-2">
            Thêm môn học
          </button>
        </form>
      </div>
      <div>
        <h2 className="text-xl mb-2">Danh sách môn học</h2>
        {subjects.map(subject => (
          <div key={subject._id} className="mb-4 p-4 border rounded">
            <h3 className="text-lg font-semibold">{subject.name}</h3>
            <p>Bắt đầu: {new Date(subject.startDate).toLocaleDateString()}</p>
            <p>Kết thúc: {new Date(subject.endDate).toLocaleDateString()}</p>
            <button
              onClick={() => createRoadmap(subject._id)}
              className="bg-green-500 text-white p-2 mt-2"
            >
              Tạo lộ trình học
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SubjectsPage;