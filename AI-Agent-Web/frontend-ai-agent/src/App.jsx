import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import ProfilePage from './pages/Dashboard/ProfilePage';
import SchedulePage from './pages/Dashboard/SchedulePage';
import GoalsPage from './pages/Dashboard/GoalsPage';
import PlanPage from './pages/Dashboard/PlanPage';
import FeedbackPage from './pages/Dashboard/FeedbackPage';
import ChatPage from './pages/AI/ChatPage';
import SubjectsPage from './pages/SubjectsPage';
import ExercisesPage from './pages/ExercisesPage';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard/profile" element={<ProfilePage />} />
        <Route path="/dashboard/schedule" element={<SchedulePage />} />
        <Route path="/dashboard/goals" element={<GoalsPage />} />
        <Route path="/dashboard/plan" element={<PlanPage />} />
        <Route path="/dashboard/feedback" element={<FeedbackPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/exercises" element={<ExercisesPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;