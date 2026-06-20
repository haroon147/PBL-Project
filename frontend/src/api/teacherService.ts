import client from './client';
import type {
  AssignedSubject,
  EvaluationMeasure,
  EvaluationResult,
  GradeDistribution,
  Student,
  StudentEvaluation,
  TeacherDashboardStats,
} from '../types';

export const getDashboard = () =>
  client.get<{ stats: TeacherDashboardStats; gradeDistribution: GradeDistribution }>(
    '/api/teacher/dashboard'
  );

/** Subjects this teacher has been assigned by an admin to evaluate */
export const getAssignedSubjects = () => client.get<AssignedSubject[]>('/api/teacher/subjects');

export const getAssignedStudents = (subjectId: string) =>
  client.get<Student[]>(`/api/teacher/assigned-students/${subjectId}`);

export const getSubjectMeasures = (subjectId: string) =>
  client.get<EvaluationMeasure[]>(`/api/teacher/subjects/${subjectId}/evaluation-measures`);

export const submitEvaluation = (payload: {
  studentId: string;
  subjectId: string;
  measures: StudentEvaluation['measures'];
  totalScore: number;
  overallComments?: string;
}) => client.post('/api/teacher/evaluations', payload);

/** This evaluator's own previously-submitted evaluations for a subject */
export const getMyEvaluations = (subjectId: string) =>
  client.get(`/api/teacher/evaluations/${subjectId}`);

/** Combined results across all assigned evaluators, for the subject creator */
export const getResults = (subjectId: string) =>
  client.get<EvaluationResult[]>(`/api/teacher/results/${subjectId}`);
