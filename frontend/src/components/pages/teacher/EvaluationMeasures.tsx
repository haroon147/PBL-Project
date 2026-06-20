import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../../../context/AuthContext';

interface Subject {
  _id: string;
  name: string;
  createdBy: {
    _id: string;
    name: string;
  };
}

interface EvaluationMeasure {
  _id?: string;
  name: string;
  description: string;
  percentage: number;
  subject: string;
}

const EvaluationMeasures: React.FC = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [measures, setMeasures] = useState<EvaluationMeasure[]>([]);
  const [newMeasure, setNewMeasure] = useState<Omit<EvaluationMeasure, '_id' | 'subject'>>({
    name: '',
    description: '',
    percentage: 0
  });
  const [totalPercentage, setTotalPercentage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isValid, setIsValid] = useState(false);

  // Load subjects this teacher created (only the creator sets evaluation measures)
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/subjects');
        const ownSubjects = res.data.filter((s: Subject) => s.createdBy?._id === user?._id);
        setSubjects(ownSubjects);
        if (ownSubjects.length > 0) {
          setSelectedSubject(ownSubjects[0]._id);
          fetchMeasures(ownSubjects[0]._id);
        }
      } catch (error) {
        toast.error('Failed to load subjects');
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [user]);

  // Calculate total percentage whenever measures change
  useEffect(() => {
    const total = measures.reduce((sum, measure) => sum + measure.percentage, 0);
    setTotalPercentage(total);
    setIsValid(total === 100);
  }, [measures]);

  const fetchMeasures = async (subjectId: string) => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/evaluation-measures/subject/${subjectId}`);
      setMeasures(res.data);
    } catch (error) {
      toast.error('Failed to load evaluation measures');
      setMeasures([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const subjectId = e.target.value;
    setSelectedSubject(subjectId);
    fetchMeasures(subjectId);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setNewMeasure({
      ...newMeasure,
      [name]: name === 'percentage' ? Number(value) : value
    });
  };

  const handleAddMeasure = () => {
    if (!newMeasure.name || newMeasure.percentage <= 0) {
      toast.error('Please provide a name and valid percentage');
      return;
    }

    // Create a temporary array to check if total would exceed 100%
    const updatedTotal = totalPercentage + newMeasure.percentage;
    if (updatedTotal > 100) {
      toast.error('Total percentage cannot exceed 100%');
      return;
    }

    setMeasures([
      ...measures,
      {
        ...newMeasure,
        subject: selectedSubject
      }
    ]);

    // Reset the form
    setNewMeasure({
      name: '',
      description: '',
      percentage: 0
    });
  };

  const handleDeleteMeasure = (index: number) => {
    const updatedMeasures = [...measures];
    updatedMeasures.splice(index, 1);
    setMeasures(updatedMeasures);
  };

  const handleSaveAll = async () => {
    if (!isValid) {
      toast.error('Total percentage must equal 100%');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`/api/evaluation-measures/subject/${selectedSubject}`, {
        measures
      });
      toast.success('Evaluation measures saved successfully');
    } catch (error) {
      toast.error('Failed to save evaluation measures');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Evaluation Measures</h2>
        <p className="text-gray-600 text-sm mt-1">
          Define evaluation measures and their percentages for each subject
        </p>
      </div>

      <div className="p-6">
        {/* Subject Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Subject
          </label>
          <select
            value={selectedSubject}
            onChange={handleSubjectChange}
            className="w-full md:w-64 rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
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

        {/* Add New Measure Form */}
        <div className="bg-gray-50 p-4 rounded-md mb-6">
          <h3 className="text-md font-medium text-gray-700 mb-3">Add New Evaluation Measure</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Measure Name
              </label>
              <input
                type="text"
                name="name"
                value={newMeasure.name}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Code Quality"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                name="description"
                value={newMeasure.description}
                onChange={handleInputChange}
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Brief description"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Percentage (%)
              </label>
              <input
                type="number"
                name="percentage"
                value={newMeasure.percentage}
                onChange={handleInputChange}
                min="0"
                max="100"
                className="w-full rounded-md border border-gray-300 p-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 25"
              />
            </div>
          </div>
          <button
            onClick={handleAddMeasure}
            disabled={!selectedSubject || loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 transition-colors disabled:bg-blue-300"
          >
            <Plus size={16} className="mr-2" />
            Add Measure
          </button>
        </div>

        {/* Measures List */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-md font-medium text-gray-700">Evaluation Measures</h3>
            <div className="flex items-center">
              <span className={`mr-3 text-sm ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                Total: {totalPercentage}%
              </span>
              {isValid && <Check size={18} className="text-green-600" />}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500">Loading measures...</p>
            </div>
          ) : measures.length === 0 ? (
            <div className="bg-gray-50 rounded-md p-6 text-center">
              <p className="text-gray-500">No evaluation measures defined yet.</p>
              <p className="text-sm text-gray-400 mt-1">Add measures using the form above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Measure Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Percentage
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {measures.map((measure, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {measure.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {measure.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {measure.percentage}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleDeleteMeasure(index)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSaveAll}
            disabled={!isValid || loading || measures.length === 0}
            className="px-4 py-2 bg-green-600 text-white rounded-md flex items-center hover:bg-green-700 transition-colors disabled:bg-green-300"
          >
            <Save size={16} className="mr-2" />
            {loading ? 'Saving...' : 'Save All Measures'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EvaluationMeasures;