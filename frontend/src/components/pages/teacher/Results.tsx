import React, { useState, useEffect } from 'react';
import { Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { SkeletonTableRows } from '../../ui/Skeleton';
import * as teacherService from '../../../api/teacherService';
import { useOwnedSubjects } from '../../../hooks/useOwnedSubjects';
import type { EvaluationResult } from '../../../types';

const Results: React.FC = () => {
  const { subjects, loading: subjectsLoading } = useOwnedSubjects();
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const [loading, setLoading] = useState(false);

  // Once owned subjects load, default to the first one
  useEffect(() => {
    if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0]._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects]);

  // Load results when subject changes
  useEffect(() => {
    if (!selectedSubject) return;

    const fetchResults = async () => {
      try {
        setLoading(true);
        const res = await teacherService.getResults(selectedSubject);
        setResults(res.data);
      } catch (error) {
        toast.error('Failed to load results');
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [selectedSubject]);

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubject(e.target.value);
  };

  const getGradeColor = (grade: string) => {
    const bucket = grade?.charAt(0);
    switch (bucket) {
      case 'A':
        return 'bg-green-100 text-green-800';
      case 'B':
        return 'bg-blue-100 text-blue-800';
      case 'C':
        return 'bg-yellow-100 text-yellow-800';
      case 'D':
        return 'bg-orange-100 text-orange-800';
      case 'F':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Union of evaluators across all results, for stable table columns
  const evaluatorColumns = Array.from(
    new Map(
      results
        .flatMap(r => r.evaluations)
        .map(e => [e.evaluator._id, e.evaluator])
    ).values()
  );

  const handleDownloadResults = () => {
    if (results.length === 0) {
      toast.error('No results to download');
      return;
    }

    const selectedSubjectName = subjects.find(s => s._id === selectedSubject)?.name || 'Results';

    const exportData = results.map(result => {
      const data: Record<string, any> = {
        'SAP ID': result.student.sapId,
        'Name': result.student.name,
        'Email': result.student.email,
        'Project Title': result.student.projectTitle,
      };

      evaluatorColumns.forEach(evaluator => {
        const score = result.evaluations.find(e => e.evaluator._id === evaluator._id);
        data[evaluator.name] = score ? score.totalScore : '-';
      });

      data['Average Score'] = result.averageScore.toFixed(1);
      data['Final Grade'] = result.finalGrade;

      return data;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Results');

    const fileName = `${selectedSubjectName.replace(/\s+/g, '_')}_Results.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Evaluation Results</h2>
        <p className="text-gray-600 text-sm mt-1">
          Combined results from all assigned evaluators for subjects you created
        </p>
      </div>

      <div className="p-6">
        {/* Subject Selection and Download Button */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Subject
            </label>
            <select
              value={selectedSubject}
              onChange={handleSubjectChange}
              className="w-full md:w-64 rounded-md border border-gray-300 p-2 transition-colors focus:ring-blue-500 focus:border-blue-500"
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
            onClick={handleDownloadResults}
            disabled={loading || results.length === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-md flex items-center hover:bg-blue-700 hover:shadow-md transition-all active:scale-95 disabled:bg-blue-400"
          >
            <Download size={16} className="mr-2" />
            Download Results
          </button>
        </div>

        {/* Results Table */}
        {loading || subjectsLoading ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <tbody className="bg-white divide-y divide-gray-200">
                <SkeletonTableRows columns={5} rows={5} />
              </tbody>
            </table>
          </div>
        ) : subjects.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-md text-center animate-fadeIn">
            <FileText size={40} className="mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">You haven't created any subjects yet.</p>
          </div>
        ) : results.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-md text-center animate-fadeIn">
            <FileText size={40} className="mx-auto text-gray-400 mb-2" />
            <p className="text-gray-600">No evaluation results found for this subject.</p>
            <p className="text-sm text-gray-500 mt-1">Results appear once an assigned evaluator submits scores.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Project Title
                  </th>
                  {evaluatorColumns.map((evaluator) => (
                    <th key={evaluator._id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {evaluator.name}
                    </th>
                  ))}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Average
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Final Grade
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result) => (
                  <tr key={result.student._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{result.student.name}</div>
                      <div className="text-xs text-gray-500">{result.student.sapId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {result.student.projectTitle}
                    </td>
                    {evaluatorColumns.map((evaluator) => {
                      const score = result.evaluations.find(e => e.evaluator._id === evaluator._id);
                      return (
                        <td key={evaluator._id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {score ? score.totalScore : '-'}
                        </td>
                      );
                    })}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {result.averageScore.toFixed(1)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full transition-transform hover:scale-110 inline-block ${getGradeColor(result.finalGrade)}`}>
                        {result.finalGrade}
                      </span>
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

export default Results;
