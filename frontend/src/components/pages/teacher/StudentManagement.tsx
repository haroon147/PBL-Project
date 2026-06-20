import React, { useState, useEffect } from 'react';
import { UploadCloud, Trash2, Download, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';

interface Student {
  _id?: string;
  sapId: string;
  name: string;
  email: string;
  projectTitle: string;
  subject?: string;
}

interface Subject {
  _id: string;
  name: string;
  createdBy: {
    _id: string;
    name: string;
  };
}

const StudentManagement: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);

  // Load subjects this teacher created (only the creator manages its student list)
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/subjects');
        const ownSubjects = res.data.filter((s: Subject) => s.createdBy?._id === user?._id);
        setSubjects(ownSubjects);
        if (ownSubjects.length > 0) {
          setSelectedSubject(ownSubjects[0]._id);
          fetchStudents(ownSubjects[0]._id);
        }
      } catch (error) {
        toast.error('Failed to load subjects');
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [user]);

  const fetchStudents = async (subjectId: string) => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/students/subject/${subjectId}`);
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
      const res = await axios.post('/api/subjects', { name: newSubject });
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedSubject) {
      toast.error('Please select or create a subject first');
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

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

      // Add subject ID to each student
      const studentsWithSubject = data.map(student => ({
        ...student,
        subject: selectedSubject
      }));

      // Upload to server
      const res = await axios.post('/api/students/bulk', {
        students: studentsWithSubject,
        subjectId: selectedSubject
      });

      fetchStudents(selectedSubject);
      toast.success(`${res.data.added} students added successfully`);
    } catch (error) {
      toast.error('Failed to upload students');
    } finally {
      setUploadLoading(false);
      // Reset file input
      e.target.value = '';
    }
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

  const handleDeleteStudent = async (studentId: string) => {
    try {
      await axios.delete(`/api/students/${studentId}`);
      setStudents(students.filter(student => student._id !== studentId));
      toast.success('Student removed successfully');
    } catch (error) {
      toast.error('Failed to delete student');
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
              disabled={loading || subjects.length === 0}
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
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 transition-colors mt-4 md:mt-0"
          >
            <Plus size={16} className="mr-2" />
            New Subject
          </button>
        </div>

        {/* Excel Upload */}
        <div className="mb-8">
          <div className="border-dashed border-2 border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50">
            <UploadCloud className="h-12 w-12 text-gray-400 mb-4" />
            <p className="mb-2 text-sm text-gray-700">Upload student data from Excel</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 cursor-pointer transition-colors">
                <span className="flex items-center">
                  <UploadCloud size={16} className="mr-2" />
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
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors flex items-center"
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
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                    No students found. Upload an Excel file to add students.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-gray-50">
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
                        onClick={() => handleDeleteStudent(student._id!)}
                        className="text-red-600 hover:text-red-900"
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
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={() => setIsModalOpen(false)}></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg leading-6 font-medium text-gray-900">
                        Create New Subject
                      </h3>
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="text-gray-400 hover:text-gray-500"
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
                        className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 focus:border-blue-500 focus:ring-blue-500"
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
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleCreateSubject}
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentManagement;