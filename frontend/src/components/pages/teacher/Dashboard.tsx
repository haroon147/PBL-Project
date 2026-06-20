import React, { useState, useEffect } from 'react';
import { BookOpen, Users, ClipboardCheck, BookCheck } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import AnimatedCounter from '../../ui/AnimatedCounter';
import { SkeletonCard } from '../../ui/Skeleton';
import * as teacherService from '../../../api/teacherService';
import type { TeacherDashboardStats, GradeDistribution } from '../../../types';

// Register ChartJS components
ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<TeacherDashboardStats>({
    subjects: 0,
    students: 0,
    evaluationsCompleted: 0,
    evaluationsPending: 0
  });
  const [gradeDistribution, setGradeDistribution] = useState<GradeDistribution>({
    A: 0,
    B: 0,
    C: 0,
    D: 0,
    F: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await teacherService.getDashboard();
        setStats(statsRes.data.stats);
        setGradeDistribution(statsRes.data.gradeDistribution);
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
      title: 'Subjects',
      value: stats.subjects,
      icon: <BookOpen className="h-6 w-6 text-blue-600" />,
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600'
    },
    {
      title: 'Students',
      value: stats.students,
      icon: <Users className="h-6 w-6 text-indigo-600" />,
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600'
    },
    {
      title: 'Evaluations Completed',
      value: stats.evaluationsCompleted,
      icon: <BookCheck className="h-6 w-6 text-green-600" />,
      bgColor: 'bg-green-50',
      textColor: 'text-green-600'
    },
    {
      title: 'Evaluations Pending',
      value: stats.evaluationsPending,
      icon: <ClipboardCheck className="h-6 w-6 text-amber-600" />,
      bgColor: 'bg-amber-50',
      textColor: 'text-amber-600'
    }
  ];

  // Pie chart data for grade distribution
  const gradeData = {
    labels: ['A', 'B', 'C', 'D', 'F'],
    datasets: [
      {
        data: [
          gradeDistribution.A,
          gradeDistribution.B,
          gradeDistribution.C,
          gradeDistribution.D,
          gradeDistribution.F
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.7)',  // Green for A
          'rgba(59, 130, 246, 0.7)', // Blue for B
          'rgba(234, 179, 8, 0.7)',  // Yellow for C
          'rgba(249, 115, 22, 0.7)', // Orange for D
          'rgba(239, 68, 68, 0.7)'   // Red for F
        ],
        borderColor: [
          'rgba(34, 197, 94, 1)',
          'rgba(59, 130, 246, 1)',
          'rgba(234, 179, 8, 1)',
          'rgba(249, 115, 22, 1)',
          'rgba(239, 68, 68, 1)'
        ],
        borderWidth: 1,
      },
    ],
  };

  // Bar chart data for evaluations by subject (mock data)
  const evaluationData = {
    labels: ['Web Dev', 'Database', 'Mobile App', 'AI Project'],
    datasets: [
      {
        label: 'Completed',
        data: [65, 42, 28, 15],
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
      },
      {
        label: 'Pending',
        data: [12, 8, 14, 5],
        backgroundColor: 'rgba(249, 115, 22, 0.7)',
      },
    ],
  };

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow-md p-6 text-white mb-6 animate-fadeIn">
        <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'Teacher'}!</h1>
        <p className="mt-2 opacity-90">
          Here's an overview of your project-based learning evaluation activities.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {statCards.map((card, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 animate-fadeIn"
                style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'backwards' }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.title}</p>
                    <p className={`text-2xl font-semibold mt-1 ${card.textColor}`}>
                      <AnimatedCounter value={card.value} />
                    </p>
                  </div>
                  <div className={`p-3 rounded-full ${card.bgColor} transition-transform duration-200 hover:scale-110`}>
                    {card.icon}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Grade Distribution Chart */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
              <h2 className="text-lg font-medium text-gray-800 mb-4">Overall Grade Distribution</h2>
              <div className="h-64 flex items-center justify-center">
                <Pie
                  data={gradeData}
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

            {/* Evaluation Progress Chart */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 transition-shadow hover:shadow-md">
              <h2 className="text-lg font-medium text-gray-800 mb-4">Evaluation Status by Subject</h2>
              <div className="h-64">
                <Bar 
                  data={evaluationData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                    scales: {
                      x: {
                        stacked: false,
                      },
                      y: {
                        stacked: false,
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TeacherDashboard;