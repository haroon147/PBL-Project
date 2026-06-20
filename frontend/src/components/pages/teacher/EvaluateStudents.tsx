import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';

interface AssignedSubject {
  _id: string;
  name: string;
  createdBy: {
    _id: string;
    name: string;
  };
  evaluationStartDate: string;
  evaluationEndDate: string;
  isOpen: boolean;
}

interface Student {
  _id: string;
  sapId: string;
  name: string;
  email: string;
  projectTitle: string;
}

interface EvaluationMeasure {
  _id: string;
  name: string;
  description: string;
  percentage: number;
}

interface StudentEvaluation {
  student: string;
  measures: {
    measure: string;
    score: number;
    maxScore: number;
  }[];
  totalScore: number;
}

const EvaluateStudents: React.FC = () => {
  const [subjects, setSubjects] = useState<AssignedSubject[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [students, setStudents] = useState<Student[]>([]);
  const [measures, setMeasures] = useState<EvaluationMeasure[]>([]);
  const [evaluations, setEvaluations] = useState<StudentEvaluation[]>([]);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [accessError, setAccessError] = useState<string>('');

  const currentSubject = subjects.find(s => s._id === selectedSubject);

  // Load subjects this teacher has been assigned to evaluate
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/teacher/subjects');
        setSubjects(res.data);
        if (res.data.length > 0) {
          setSelectedSubject(res.data[0]._id);
        } else {
          setSelectedSubject('');
        }
      } catch (error) {
        toast.error('Failed to load assigned subjects');
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  // Load students and measures when subject changes
  useEffect(() => {
    if (!selectedSubject) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setAccessError('');

        const [studentsRes, measuresRes, evaluationsRes] = await Promise.all([
          axios.get(`/api/teacher/assigned-students/${selectedSubject}`),
          axios.get(`/api/teacher/subjects/${selectedSubject}/evaluation-measures`),
          axios.get(`/api/teacher/evaluations/${selectedSubject}`),
        ]);

        setStudents(studentsRes.data);
        setMeasures(measuresRes.data);

        const initialEvaluations = studentsRes.data.map((student: Student) => ({
          student: student._id,
          measures: measuresRes.data.map((measure: EvaluationMeasure) => ({
            measure: measure._id,
            score: 0,
            maxScore: measure.percentage
          })),
          totalScore: 0
        }));

        const existingEvaluations = evaluationsRes.data;
        const mergedEvaluations = initialEvaluations.map((initialEval: StudentEvaluation) => {
          const existing = existingEvaluations.find(
            (evaluation: any) => (evaluation.student?._id || evaluation.student) === initialEval.student
          );
          if (!existing) return initialEval;

          return {
            student: initialEval.student,
            measures: initialEval.measures.map((m: any) => {
              const existingMeasure = (existing.measures || []).find(
                (em: any) => (em.measure?._id || em.measure) === m.measure
              );
              return existingMeasure
                ? { measure: m.measure, score: existingMeasure.score, maxScore: existingMeasure.maxScore }
                : m;
            }),
            totalScore: existing.totalScore ?? 0
          };
        });

        setEvaluations(mergedEvaluations);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Failed to load evaluation data';
        setAccessError(message);
        setStudents([]);
        setMeasures([]);
        setEvaluations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedSubject]);

  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedSubject(e.target.value);
  };

  const handleScoreChange = (studentIndex: number, measureIndex: number, value: number) => {
    const newEvaluations = [...evaluations];
    const measure = measures[measureIndex];

    // Ensure score doesn't exceed max score
    const score = Math.min(value, measure.percentage);

    // Update the score
    newEvaluations[studentIndex].measures[measureIndex].score = score;

    // Recalculate total score
    const totalScore = newEvaluations[studentIndex].measures.reduce(
      (sum, m) => sum + m.score, 0
    );
    newEvaluations[studentIndex].totalScore = totalScore;

    setEvaluations(newEvaluations);
  };

  const handleSaveEvaluations = async () => {
    try {
      setSaveLoading(true);

      const results = await Promise.allSettled(
        evaluations.map((evaluation) =>
          axios.post('/api/teacher/evaluations', {
            studentId: evaluation.student,
            subjectId: selectedSubject,
            measures: evaluation.measures,
            totalScore: evaluation.totalScore
          })
        )
      );

      const failed = results.filter(r => r.status === 'rejected').length;

      if (failed === 0) {
        toast.success('Evaluations saved successfully');
      } else {
        toast.error(`${failed} of ${evaluations.length} evaluations failed to save`);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to save evaluations';
      toast.error(errorMessage);
    } finally {
      setSaveLoading(false);
    }
  };

  const getStudentById = (id: string) => {
    return students.find(student => student._id === id);
  };

  const getMeasureById = (id: string) => {
    return measures.find(measure => measure._id === id);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">Evaluate Students</h2>
        <p className="text-gray-600 text-sm mt-1">
          Evaluate students for subjects the admin has assigned you to review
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
              <option value="">No subjects assigned to you</option>
            )}
            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.name} (by {subject.createdBy?.name || 'Unknown'}) {subject.isOpen ? '' : '- closed'}
              </option>
            ))}
          </select>
          {currentSubject && (
            <p className="text-xs text-gray-500 mt-1">
              Evaluation window: {new Date(currentSubject.evaluationStartDate).toLocaleDateString()} - {new Date(currentSubject.evaluationEndDate).toLocaleDateString()}
              {!currentSubject.isOpen && ' (not currently open)'}
            </p>
          )}
        </div>

        {/* Evaluation Table */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-3 text-gray-600">Loading evaluation data...</p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
            <p className="text-yellow-700">
              You haven't been assigned by an admin to evaluate any subject yet.
            </p>
          </div>
        ) : accessError ? (
          <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
            <p className="text-yellow-700">{accessError}</p>
          </div>
        ) : students.length === 0 || measures.length === 0 ? (
          <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200">
            <p className="text-yellow-700">
              {students.length === 0
                ? 'No students found for this subject yet.'
                : 'No evaluation measures defined for this subject yet.'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    {measures.map((measure) => (
                      <th key={measure._id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {measure.name} ({measure.percentage}%)
                      </th>
                    ))}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Score
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {evaluations.map((evaluation, studentIndex) => {
                    const student = getStudentById(evaluation.student);
                    if (!student) return null;

                    return (
                      <tr key={student._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">{student.sapId}</div>
                        </td>

                        {evaluation.measures.map((measureEval, measureIndex) => {
                          const measure = getMeasureById(measureEval.measure);
                          if (!measure) return null;

                          return (
                            <td key={measure._id} className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="number"
                                value={measureEval.score}
                                onChange={(e) => handleScoreChange(studentIndex, measureIndex, Number(e.target.value))}
                                min="0"
                                max={measure.percentage}
                                disabled={currentSubject ? !currentSubject.isOpen : false}
                                className="w-16 rounded-md border border-gray-300 p-1 text-center disabled:bg-gray-100"
                              />
                              <span className="text-xs text-gray-500 ml-1">/ {measure.percentage}</span>
                            </td>
                          );
                        })}

                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {evaluation.totalScore} / 100
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Save Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSaveEvaluations}
                disabled={saveLoading || (currentSubject ? !currentSubject.isOpen : false)}
                className="px-4 py-2 bg-green-600 text-white rounded-md flex items-center hover:bg-green-700 transition-colors disabled:bg-green-400"
              >
                {saveLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} className="mr-2" />
                    Save Evaluations
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EvaluateStudents;
