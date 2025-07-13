import React, { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';

const ExercisesPage = () => {
  const [subjectId, setSubjectId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [exercises, setExercises] = useState([]);

  const fetchExercises = async () => {
    try {
      const response = await axios.get(`/api/exercises/${subjectId}/${chapterId}`);
      setExercises(response.data);
    } catch (error) {
      console.error('Lỗi khi lấy bài tập:', error);
      alert('Lấy bài tập thất bại');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Bài tập</h1>
      <div className="mb-4">
        <h2 className="text-xl mb-2">Chọn môn học và chương</h2>
        <input
          type="text"
          value={subjectId}
          onChange={e => setSubjectId(e.target.value)}
          placeholder="Mã môn học"
          className="border p-2 mr-2"
        />
        <input
          type="text"
          value={chapterId}
          onChange={e => setChapterId(e.target.value)}
          placeholder="Mã chương"
          className="border p-2 mr-2"
        />
        <button onClick={fetchExercises} className="bg-blue-500 text-white p-2">
          Lấy bài tập
        </button>
      </div>
      <div>
        {exercises.map(exercise => (
          <div key={exercise._id} className="mb-4 p-4 border rounded">
            <h3 className="text-lg font-semibold">{exercise.title}</h3>
            <p>{exercise.description}</p>
            <SubmissionForm exerciseId={exercise._id} />
          </div>
        ))}
      </div>
    </div>
  );
};

const SubmissionForm = ({ exerciseId }) => {
  const { register, handleSubmit, reset } = useForm();
  const [files, setFiles] = useState([]);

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
    formData.append('exerciseId', exerciseId);
    formData.append('answer', data.answer);
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      await axios.post('/api/exercises/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFiles([]);
      reset();
      alert('Nộp bài thành công');
    } catch (error) {
      console.error('Lỗi khi nộp bài:', error);
      alert('Nộp bài thất bại');
    }
  };

  return (
    <div className="mt-2">
      <textarea
        {...register('answer')}
        placeholder="Câu trả lời của bạn"
        className="border p-2 w-full mb-2"
      />
      <div {...getRootProps()} className="border-dashed border-2 p-4 mb-2">
        <input {...getInputProps()} />
        <p>Kéo thả file vào đây, hoặc click để chọn file</p>
      </div>
      <button onClick={handleSubmit(onSubmit)} className="bg-green-500 text-white p-2">
        Nộp bài
      </button>
    </div>
  );
};

export default ExercisesPage;