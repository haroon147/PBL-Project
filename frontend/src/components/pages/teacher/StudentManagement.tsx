import React, { useState, useEffect } from 'react';
import { UploadCloud, Trash2, Download, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import ConfirmModal from '../../ui/ConfirmModal';
import { SkeletonTableRows } from '../../ui/Skeleton';
import * as subjectService from '../../../api/subjectService';
import * as studentService from '../../../api/studentService';
import { useOwnedSubjects } from '../../../hooks/useOwnedSubjects';
import type { Student } from '../../../types';

const StudentManagement: React.FC = () => {
  const { subjects, setSubjects, loading: subjectsLoading } = useOwnedSubjects();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Once owned subjects load, default to the first one
  useEffect(() => {
    if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0]._id);
      fetchStudents(subjects[0]._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects]);

  const fetchStudents = async (subjectId: string) => {
    try {
      setLoading(true);
      const res = await studentService.getStudentsBySubject(subjectId);
      setStudents(res.data);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subjectId = e.target.value;
    setSelectedSubject(subjectId);
    fetchStudents(subjectId);
  };

  const handleCreateSubject = async () => {
    if (!newSubject.trim()) {
      toast.error('Subject name cannot be empty');
      return;
    }

    try {
      setLoading(true);
      const res = await subjectService.createSubject(newSubject);
      setSubjects([...subjects, res.data]);
      setSelectedSubject(res.data._id);
      setNewSubject('');
      setIsModalOpen(false);
      toast.success('Subject created successfully');
    } catch (error) {
      toast.error('Failed to create subject');
    } finally {
      setLoading(false);
    }
  };

  const processFile = async (file: File) => {
    if (!selectedSubject) {
      toast.error('Please select or create a subject first');
      return;
    }

    try {
      setUploadLoading(true);
      const data = await readExcel(file);

      if (!data || data.length === 0) {
        toast.error('No data found in the Excel file');
        return;
      }

      // Validate data structure
      const requiredColumns = ['sapId', 'name', 'email', 'projectTitle'];
      const firstRow = data[0];

      const missingColumns = requiredColumns.filter(col => !(col in firstRow));
      if (missingColumns.length > 0) {
        toast.error(`Missing required columns: ${missingColumns.join(', ')}`);
        return;
      }

      const res = await studentService.bulkCreateStudents(selectedSubject, data);

      fetchStudents(selectedSubject);
      toast.success(`${res.data.added} students added successfully`);
    } catch (error) {
      toast.error('Failed to upload students');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await processFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) await processFile(file);
  };

  const readExcel = (file: File): Promise<any[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const json = XLSX.utils.sheet_to_json(worksheet);
          resolve(json);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsBinaryString(file);
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      await studentService.deleteStudent(deleteTarget._id);
      setStudents(students.filter(student => student._id !== deleteTarget._id));
      toast.success('Student removed successfully');
      setDeleteTarget(null);
    } catch (error) {
      toast.error('Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadTemplate = () => {
    const worksheet = XLSX.utils.json_to_sheet([
      {
        sapId: 'SA001',
        name: 'John Doe',
        email: 'john@example.com',
        projectTitle: 'Web Application Development'
      }
    ]);
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
    XLSX.writeFile(workbook, 'student_template.xlsx');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Student Management</h2>
        <p className="text-gray-600 text-sm mt-1">
          Upload student data from Excel or manage individual students
        </p>
      </div>

      <div className="p-6">
        {/* Subject Selection */}
        <div className="flex flex-col md:flex-row items-start md:items-center mb-6 gap-4">
          <div className="w-full md:w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={handleSubjectChange}
              className="w-full rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={subjectsLoading || subjects.length === 0}
            >
              {subjects.length === 0 && (
                <option value="">No subjects available</option>
              )}
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 hover:shadow-md transition-all active:scale-95 mt-4 md:mt-0"
          >
            <Plus size={16} className="mr-2" />
            New Subject
          </button>
        </div>

        {/* Excel Upload */}
        <div className="mb-8">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-dashed border-2 rounded-lg p-6 flex flex-col items-center justify-center transition-colors duration-200 ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'
            }`}
          >
            <UploadCloud
              className={`h-12 w-12 mb-4 transition-all duration-200 ${
                dragActive ? 'text-blue-500 scale-110' : 'text-gray-400'
              }`}
            />
            <p className="mb-2 text-sm text-gray-700">
              {dragActive ? 'Drop the file to upload' : 'Drag & drop or upload student data from Excel'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 hover:shadow-md cursor-pointer transition-all active:scale-95">
                <span className="flex items-center">
                  {uploadLoading ? (
                    <span className="mr-2 h-4 w-4 border-2 border-white/60 border-t-white rounded-full animate-spin" />
                  ) : (
                    <UploadCloud size={16} className="mr-2" />
                  )}
                  {uploadLoading ? 'Uploading...' : 'Select Excel File'}
                </span>
                <input
                  type="file"
                  className="hidden"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  disabled={uploadLoading || !selectedSubject}
                />
              </label>

              <button
                onClick={handleDownloadTemplate}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-all active:scale-95 flex items-center"
              >
                <Download size={16} className="mr-2" />
                Download Template
              </button>
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SAP ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Project Title
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading || subjectsLoading ? (
                <SkeletonTableRows columns={5} />
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    No students found. Upload an Excel file to add students.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.sapId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.projectTitle}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setDeleteTarget(student)}
                        className="text-red-600 hover:text-red-900 transition-transform hover:scale-110 inline-block"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Subject Modal */}
      {isModalOpen && (
        <div className="fixed z-50 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity animate-fadeIn" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setIsModalOpen(false)}></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full animate-scaleIn">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Create New Subject
                      </h3>
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="text-gray-400 hover:text-gray-500 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <div className="mt-4">
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700">
                        Subject Name
                      </label>
                      <input
                        type="text"
                        id="subject"
                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 transition-colors focus:border-blue-500 focus:ring-blue-500"
                        value={newSubject}
                        onChange={(e) => setNewSubject(e.target.value)}
                        placeholder="e.g., Web Development"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm transition-all active:scale-95"
                  onClick={handleCreateSubject}
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-all active:scale-95"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete student"
        message={`Remove ${deleteTarget?.name} from this subject? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default StudentManagement;