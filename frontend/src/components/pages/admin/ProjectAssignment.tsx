import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmModal from '../../ui/ConfirmModal';
import { SkeletonTableRows } from '../../ui/Skeleton';
import * as adminService from '../../../api/adminService';
import type { Subject, Teacher, TeacherAssignment } from '../../../types';

const ProjectAssignment: React.FC = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAssignment, setNewAssignment] = useState({
    teacherId: '',
    evaluationStartDate: '',
    evaluationEndDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({
    teacherId: '',
    evaluationStartDate: '',
    evaluationEndDate: ''
  });
  const [removeTarget, setRemoveTarget] = useState<TeacherAssignment | null>(null);

  const selectedSubject = subjects.find(s => s._id === selectedSubjectId);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [subjectsRes, teachersRes] = await Promise.all([
        adminService.getSubjects(),
        adminService.getTeachers()
      ]);

      setSubjects(subjectsRes.data);
      setTeachers(teachersRes.data);

      if (subjectsRes.data.length > 0) {
        setSelectedSubjectId(subjectsRes.data[0]._id);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubjectId(e.target.value);
  };

  const resetForm = () => {
    setNewAssignment({
      teacherId: '',
      evaluationStartDate: '',
      evaluationEndDate: ''
    });
    setFormErrors({
      teacherId: '',
      evaluationStartDate: '',
      evaluationEndDate: ''
    });
  };

  const handleOpenModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const validateForm = () => {
    let isValid = true;
    const errors = {
      teacherId: '',
      evaluationStartDate: '',
      evaluationEndDate: ''
    };

    if (!newAssignment.teacherId) {
      errors.teacherId = 'Teacher is required';
      isValid = false;
    }

    if (!newAssignment.evaluationStartDate) {
      errors.evaluationStartDate = 'Start date is required';
      isValid = false;
    }

    if (!newAssignment.evaluationEndDate) {
      errors.evaluationEndDate = 'End date is required';
      isValid = false;
    } else if (
      newAssignment.evaluationStartDate &&
      new Date(newAssignment.evaluationEndDate) <= new Date(newAssignment.evaluationStartDate)
    ) {
      errors.evaluationEndDate = 'End date must be after start date';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setNewAssignment({
      ...newAssignment,
      [name]: value
    });

    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const handleAssignTeacher = async () => {
    if (!validateForm() || !selectedSubjectId) return;

    try {
      setSaving(true);
      const res = await adminService.assignTeachers(selectedSubjectId, {
        teachers: [{ teacherId: newAssignment.teacherId }],
        evaluationStartDate: newAssignment.evaluationStartDate,
        evaluationEndDate: newAssignment.evaluationEndDate
      });

      setSubjects(subjects.map(s => (s._id === selectedSubjectId ? res.data : s)));
      setIsModalOpen(false);
      resetForm();
      toast.success('Evaluator assigned successfully');
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to assign evaluator';
      toast.error(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!selectedSubjectId || !removeTarget) return;

    try {
      setSaving(true);
      const res = await adminService.removeTeacherAssignment(selectedSubjectId, removeTarget.teacher._id);
      setSubjects(subjects.map(s => (s._id === selectedSubjectId ? res.data : s)));
      toast.success('Evaluator removed successfully');
      setRemoveTarget(null);
    } catch (error) {
      toast.error('Failed to remove evaluator');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Project Assignment</h2>
        <p className="text-gray-600 text-sm mt-1">
          Assign teachers to evaluate projects and set evaluation periods
        </p>
      </div>

      <div className="p-6">
        {/* Subject Selection */}
        <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Subject
            </label>
            <select
              value={selectedSubjectId}
              onChange={handleSubjectChange}
              className="w-full md:w-64 rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={loading || subjects.length === 0}
            >
              {subjects.length === 0 && (
                <option value="">No subjects available</option>
              )}
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>
                  {subject.name} (by {subject.createdBy?.name || 'Unknown'})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleOpenModal}
            disabled={!selectedSubjectId || loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 hover:shadow-md transition-all active:scale-95 disabled:bg-blue-400"
          >
            <UserPlus size={16} className="mr-2" />
            Assign Evaluator
          </button>
        </div>

        {/* Assignments Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Evaluator
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Evaluation Period
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <SkeletonTableRows columns={3} />
              ) : !selectedSubject || (selectedSubject.assignedTeachers ?? []).length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                    No evaluators assigned for this subject.
                  </td>
                </tr>
              ) : (
                (selectedSubject.assignedTeachers ?? []).map((assignment) => (
                  <tr key={assignment.teacher._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {assignment.teacher.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(assignment.evaluationStartDate).toLocaleDateString()} - {new Date(assignment.evaluationEndDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setRemoveTarget(assignment)}
                        disabled={saving}
                        className="text-red-600 hover:text-red-900 disabled:text-red-300 transition-transform hover:scale-110 inline-block"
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

      {/* Add Assignment Modal */}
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
                        Assign Evaluator
                      </h3>
                      <button
                        onClick={() => setIsModalOpen(false)}
                        className="text-gray-400 hover:text-gray-500 transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                    <div className="mt-4 space-y-4">
                      <div>
                        <label htmlFor="teacherId" className="block text-sm font-medium text-gray-700">
                          Select Evaluator
                        </label>
                        <select
                          id="teacherId"
                          name="teacherId"
                          className={`mt-1 block w-full rounded-md border ${formErrors.teacherId ? 'border-red-300' : 'border-gray-300'} py-2 px-3 transition-colors focus:border-blue-500 focus:ring-blue-500`}
                          value={newAssignment.teacherId}
                          onChange={handleInputChange}
                        >
                          <option value="">Select a teacher</option>
                          {teachers.map((teacher) => (
                            <option key={teacher._id} value={teacher._id}>
                              {teacher.name}
                            </option>
                          ))}
                        </select>
                        {formErrors.teacherId && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.teacherId}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="evaluationStartDate" className="block text-sm font-medium text-gray-700">
                          Evaluation Start Date
                        </label>
                        <input
                          type="date"
                          id="evaluationStartDate"
                          name="evaluationStartDate"
                          className={`mt-1 block w-full rounded-md border ${formErrors.evaluationStartDate ? 'border-red-300' : 'border-gray-300'} py-2 px-3 transition-colors focus:border-blue-500 focus:ring-blue-500`}
                          value={newAssignment.evaluationStartDate}
                          onChange={handleInputChange}
                        />
                        {formErrors.evaluationStartDate && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.evaluationStartDate}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="evaluationEndDate" className="block text-sm font-medium text-gray-700">
                          Evaluation End Date
                        </label>
                        <input
                          type="date"
                          id="evaluationEndDate"
                          name="evaluationEndDate"
                          className={`mt-1 block w-full rounded-md border ${formErrors.evaluationEndDate ? 'border-red-300' : 'border-gray-300'} py-2 px-3 transition-colors focus:border-blue-500 focus:ring-blue-500`}
                          value={newAssignment.evaluationEndDate}
                          onChange={handleInputChange}
                        />
                        {formErrors.evaluationEndDate && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.evaluationEndDate}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:bg-blue-400 transition-all active:scale-95"
                  onClick={handleAssignTeacher}
                  disabled={saving}
                >
                  <Check size={16} className="mr-2 inline" />
                  {saving ? 'Assigning...' : 'Assign'}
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
        open={!!removeTarget}
        title="Remove evaluator"
        message={`Remove ${removeTarget?.teacher.name} as an evaluator for this subject?`}
        confirmLabel="Remove"
        loading={saving}
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
};

export default ProjectAssignment;
