import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../ui/Sidebar';
import Header from '../ui/Header';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import ManageTeachers from '../pages/admin/ManageTeachers';
import ProjectAssignment from '../pages/admin/ProjectAssignment';
import Reports from '../pages/admin/Reports';

// Admin Routes Configuration
const adminRoutes = [
  { path: 'dashboard', name: 'Dashboard', component: AdminDashboard },
  { path: 'teachers', name: 'Manage Teachers', component: ManageTeachers },
  { path: 'projects', name: 'Project Assignment', component: ProjectAssignment },
  { path: 'reports', name: 'Reports', component: Reports },
];

const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar routes={adminRoutes} userRole="admin" />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          title="Admin Dashboard"
          user={user}
          onLogout={logout}
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 md:p-6">
          <div key={location.pathname} className="animate-fadeIn">
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="teachers" element={<ManageTeachers />} />
              <Route path="projects" element={<ProjectAssignment />} />
              <Route path="reports" element={<Reports />} />
              <Route path="*" element={<AdminDashboard />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;