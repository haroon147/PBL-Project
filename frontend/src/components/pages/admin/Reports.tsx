import React, { useState, useEffect } from 'react';
import { Download, Filter, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { SkeletonTableRows } from '../../ui/Skeleton';
import * as reportService from '../../../api/reportService';
import type { SubjectReport } from '../../../types';

const Reports: React.FC = () => {
  const [reports, setReports] = useState<SubjectReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<SubjectReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    teacherName: '',
    minAverageScore: '',
    completionStatus: 'all' // 'all', 'complete', 'incomplete'
  });

  // Fetch reports on component mount
  useEffect(() => {
    fetchReports();
  }, []);

  // Apply filters when reports or filters change
  useEffect(() => {
    applyFilters();
  }, [reports, filters]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await reportService.getReports();
      setReports(res.data);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reports];
    
    // Filter by teacher name
    if (filters.teacherName) {
      filtered = filtered.filter(report => 
        report.teacher.name.toLowerCase().includes(filters.teacherName.toLowerCase())
      );
    }
    
    // Filter by average score
    if (filters.minAverageScore) {
      const minScore = parseFloat(filters.minAverageScore);
      filtered = filtered.filter(report => report.averageScore >= minScore);
    }
    
    // Filter by completion status
    if (filters.completionStatus !== 'all') {
      filtered = filtered.filter(report => {
        const isComplete = report.evaluatedStudents === report.totalStudents;
        return filters.completionStatus === 'complete' ? isComplete : !isComplete;
      });
    }
    
    setFilteredReports(filtered);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  const resetFilters = () => {
    setFilters({
      teacherName: '',
      minAverageScore: '',
      completionStatus: 'all'
    });
  };

  const getCompletionPercentage = (report: SubjectReport) => {
    if (report.totalStudents === 0) return 0;
    return Math.round((report.evaluatedStudents / report.totalStudents) * 100);
  };

  const handleDownloadReports = () => {
    if (filteredReports.length === 0) {
      toast.error('No reports to download');
      return;
    }
    
    // Prepare data for export
    const exportData = filteredReports.map(report => ({
      'Subject': report.subject.name,
      'Teacher': report.teacher.name,
      'Total Students': report.totalStudents,
      'Evaluated Students': report.evaluatedStudents,
      'Completion %': getCompletionPercentage(report) + '%',
      'Average Score': report.averageScore.toFixed(1),
      'A Grades': report.gradeDistribution.A,
      'B Grades': report.gradeDistribution.B,
      'C Grades': report.gradeDistribution.C,
      'D Grades': report.gradeDistribution.D,
      'F Grades': report.gradeDistribution.F
    }));
    
    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    
    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Reports');
    
    // Export to file
    XLSX.writeFile(workbook, 'PBL_Reports.xlsx');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Project Reports</h2>
        <p className="text-gray-600 text-sm mt-1">
          View and download comprehensive reports for all projects
        </p>
      </div>

      <div className="p-6">
        {/* Filters */}
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <div className="flex items-center mb-4">
            <Filter size={18} className="mr-2 text-gray-500" />
            <h3 className="text-md font-medium text-gray-700">Filter Reports</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="teacherName" className="block text-sm font-medium text-gray-700 mb-1">
                Teacher Name
              </label>
              <input
                type="text"
                id="teacherName"
                name="teacherName"
                value={filters.teacherName}
                onChange={handleFilterChange}
                className="w-full rounded-md border border-gray-300 p-2 transition-colors focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search by teacher name"
              />
            </div>
            
            <div>
              <label htmlFor="minAverageScore" className="block text-sm font-medium text-gray-700 mb-1">
                Min Average Score
              </label>
              <input
                type="number"
                id="minAverageScore"
                name="minAverageScore"
                value={filters.minAverageScore}
                onChange={handleFilterChange}
                min="0"
                max="100"
                className="w-full rounded-md border border-gray-300 p-2 transition-colors focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 70"
              />
            </div>
            
            <div>
              <label htmlFor="completionStatus" className="block text-sm font-medium text-gray-700 mb-1">
                Completion Status
              </label>
              <select
                id="completionStatus"
                name="completionStatus"
                value={filters.completionStatus}
                onChange={handleFilterChange}
                className="w-full rounded-md border border-gray-300 p-2 transition-colors focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All</option>
                <option value="complete">Complete</option>
                <option value="incomplete">Incomplete</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end mt-4">
            <button
              onClick={resetFilters}
              className="group px-3 py-1 flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors active:scale-95"
            >
              <RefreshCw size={14} className="mr-1 transition-transform group-active:-rotate-180" />
              Reset Filters
            </button>
          </div>
        </div>

        {/* Download Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleDownloadReports}
            disabled={loading || filteredReports.length === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 hover:shadow-md transition-all active:scale-95 disabled:bg-blue-400"
          >
            <Download size={16} className="mr-2" />
            Download Reports
          </button>
        </div>

        {/* Reports Table */}
        {loading ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <tbody className="bg-white divide-y divide-gray-200">
                <SkeletonTableRows columns={6} rows={5} />
              </tbody>
            </table>
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-md text-center animate-fadeIn">
            <FileText size={40} className="mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">No reports found matching your filters.</p>
            {reports.length > 0 && (
              <p className="text-sm text-gray-500 mt-1">Try adjusting your filter criteria.</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Teacher
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completion
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade Distribution
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReports.map((report) => (
                  <tr key={report.subject._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {report.subject.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {report.teacher.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="bg-gray-200 rounded-full h-2.5 mr-2 w-24">
                          <div
                            className="bg-blue-600 h-2.5 rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${getCompletionPercentage(report)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-700">
                          {getCompletionPercentage(report)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {report.evaluatedStudents} / {report.totalStudents}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <span className={`
                        ${report.averageScore >= 90 ? 'text-green-600' : 
                          report.averageScore >= 80 ? 'text-blue-600' :
                          report.averageScore >= 70 ? 'text-yellow-600' :
                          report.averageScore >= 60 ? 'text-orange-600' : 'text-red-600'}
                      `}>
                        {report.averageScore.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-1">
                        <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-0.5 rounded transition-transform hover:scale-110">
                          A: {report.gradeDistribution.A}
                        </span>
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded transition-transform hover:scale-110">
                          B: {report.gradeDistribution.B}
                        </span>
                        <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-0.5 rounded transition-transform hover:scale-110">
                          C: {report.gradeDistribution.C}
                        </span>
                        <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-0.5 rounded transition-transform hover:scale-110">
                          D: {report.gradeDistribution.D}
                        </span>
                        <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded transition-transform hover:scale-110">
                          F: {report.gradeDistribution.F}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;