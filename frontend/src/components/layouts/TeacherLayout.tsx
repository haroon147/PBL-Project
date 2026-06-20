import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../ui/Sidebar';
import Header from '../ui/Header';

// Teacher Pages
import TeacherDashboard from '../pages/teacher/Dashboard';
import StudentManagement from '../pages/teacher/StudentManagement';
import EvaluationMeasures from '../pages/teacher/EvaluationMeasures';
import EvaluateStudents from '../pages/teacher/EvaluateStudents';
import Results from '../pages/teacher/Results';

// Teacher Routes Configuration
const teacherRoutes = [
  { path: 'dashboard', name: 'Dashboard', component: TeacherDashboard },
  { path: 'students', name: 'Student Management', component: StudentManagement },
  { path: 'evaluation-measures', name: 'Evaluation Measures', component: EvaluationMeasures },
  { path: 'evaluate', name: 'Evaluate Students', component: EvaluateStudents },
  { path: 'results', name: 'Results', component: Results },
];

const TeacherLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar routes={teacherRoutes} userRole="teacher" />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Teacher Dashboard"
          user={user}
          onLogout={logout}
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-6">
          <div key={location.pathname} className="animate-fadeIn">
            <Routes>
              <Route path="dashboard" element={<TeacherDashboard />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="evaluation-measures" element={<EvaluationMeasures />} />
              <Route path="evaluate" element={<EvaluateStudents />} />
              <Route path="results" element={<Results />} />
              <Route path="*" element={<TeacherDashboard />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;