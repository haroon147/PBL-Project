import React, { useState, useEffect } from 'react';
import { Users, BookOpen, FileCheck, Clock } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import axios from 'axios';

// Register ChartJS components
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface AdminStats {
  teachers: number;
  subjects: number;
  completedProjects: number;
  ongoingProjects: number;
  totalStudents: number;
}

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats>({
    teachers: 0,
    subjects: 0,
    completedProjects: 0,
    ongoingProjects: 0,
    totalStudents: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await axios.get('/api/admin/dashboard');
        setStats(statsRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Stat cards data
  const statCards = [
    {
      title: 'Teachers',
      value: stats.teachers,
      icon: <Users className="h-6 w-6 text-indigo-600" />,
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600'
    },
    {
      title: 'Subjects',
      value: stats.subjects,
      icon: <BookOpen className="h-6 w-6 text-blue-600" />,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Completed Projects',
      value: stats.completedProjects,
      icon: <FileCheck className="h-6 w-6 text-green-600" />,
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Ongoing Projects',
      value: stats.ongoingProjects,
      icon: <Clock className="h-6 w-6 text-amber-600" />,
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600'
    }
  ];

  // Project status data for doughnut chart
  const projectStatusData = {
    labels: ['Completed', 'Ongoing'],
    datasets: [
      {
        data: [stats.completedProjects, stats.ongoingProjects],
        backgroundColor: [
          'rgba(34, 197, 94, 0.7)',  // Green for completed
          'rgba(234, 179, 8, 0.7)',  // Yellow for ongoing
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(234, 179, 8, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Teacher performance data (mock data)
  const teacherPerformanceData = {
    labels: ['Dr. Smith', 'Prof. Johnson', 'Dr. Williams', 'Prof. Brown', 'Dr. Jones'],
    datasets: [
      {
        label: 'Average Student Score',
        data: [85, 78, 92, 71, 88],
        backgroundColor: 'rgba(59, 130, 246, 0.7)', // Blue
      },
    ],
  };

  // Subject distribution data (mock data)
  const subjectDistributionData = {
    labels: ['Web Development', 'Database Systems', 'Mobile App Dev', 'AI & ML', 'Cybersecurity'],
    datasets: [
      {
        label: 'Number of Students',
        data: [45, 32, 28, 36, 22],
        backgroundColor: [
          'rgba(59, 130, 246, 0.7)', // Blue
          'rgba(16, 185, 129, 0.7)', // Green
          'rgba(249, 115, 22, 0.7)', // Orange
          'rgba(139, 92, 246, 0.7)', // Purple
          'rgba(239, 68, 68, 0.7)',  // Red
        ],
        borderColor: [
          'rgba(59, 130, 246, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(139, 92, 246, 1)',
          'rgba(239, 68, 68, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-lg shadow-md p-6 text-white mb-6">
        <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'Admin'}!</h1>
        <p className="mt-2 opacity-90">
          Here's an overview of the Project-Based Learning system.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {statCards.map((card, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.title}</p>
                    <p className={`text-2xl font-semibold mt-1 ${card.textColor}`}>
                      {card.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${card.bgColor}`}>
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Total Students Card */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Students</p>
                <p className="text-3xl font-semibold mt-1 text-gray-800">
                  {stats.totalStudents}
                </p>
              </div>
              <div className="flex-1 ml-10">
                <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full" 
                    style={{ width: `${Math.min(100, (stats.totalStudents / 200) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Target: 200 students
                </p>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Project Status Chart */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-lg font-medium text-gray-800 mb-4">Project Status</h2>
              <div className="h-64 flex items-center justify-center">
                <Doughnut 
                  data={projectStatusData} 
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }} 
                />
              </div>
            </div>

            {/* Teacher Performance Chart */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h2 className="text-lg font-medium text-gray-800 mb-4">Teacher Performance</h2>
              <div className="h-64">
                <Bar 
                  data={teacherPerformanceData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'top',
                      },
                      title: {
                        display: true,
                        text: 'Average Student Score by Teacher'
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        max: 100,
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>

          {/* Subject Distribution */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Subject Distribution</h2>
            <div className="h-64">
              <Bar 
                data={subjectDistributionData}
                options={{
                  indexAxis: 'y',
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                    title: {
                      display: true,
                      text: 'Students per Subject'
                    },
                  },
                }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;