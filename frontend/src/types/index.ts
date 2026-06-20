export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher';
}

export interface Teacher {
  _id: string;
  name: string;
  email: string;
  role?: string;
}

export interface TeacherAssignment {
  teacher: Teacher;
  assignedBy?: {
    _id: string;
    name: string;
  };
  evaluationStartDate: string;
  evaluationEndDate: string;
}

export interface Subject {
  _id: string;
  name: string;
  description?: string;
  createdBy: {
    _id: string;
    name: string;
    email?: string;
  };
  status?: 'draft' | 'active' | 'completed' | 'archived';
  assignedTeachers?: TeacherAssignment[];
}

/** A subject as seen by a teacher who has been assigned to evaluate it (GET /api/teacher/subjects) */
export interface AssignedSubject {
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

export interface Student {
  _id?: string;
  sapId: string;
  name: string;
  email: string;
  projectTitle: string;
  subject?: string;
}

export interface EvaluationMeasure {
  _id?: string;
  name: string;
  description: string;
  percentage: number;
  subject?: string;
}

export interface MeasureScore {
  measure: string;
  score: number;
  maxScore: number;
}

/** Client-side draft of one student's evaluation while being filled out */
export interface StudentEvaluation {
  student: string;
  measures: MeasureScore[];
  totalScore: number;
}

export interface EvaluatorScore {
  evaluator: {
    _id: string;
    name: string;
    email: string;
  };
  totalScore: number;
  grade: string;
}

/** Aggregated result across all evaluators for one student in a subject */
export interface EvaluationResult {
  student: {
    _id: string;
    sapId: string;
    name: string;
    email: string;
    projectTitle: string;
  };
  evaluations: EvaluatorScore[];
  averageScore: number;
  finalGrade: string;
  status: string;
}

export interface GradeDistribution {
  A: number;
  B: number;
  C: number;
  D: number;
  F: number;
}

export interface SubjectReport {
  subject: {
    _id: string;
    name: string;
  };
  teacher: {
    _id: string;
    name: string;
  };
  totalStudents: number;
  evaluatedStudents: number;
  averageScore: number;
  gradeDistribution: GradeDistribution;
}

export interface AdminDashboardStats {
  teachers: number;
  subjects: number;
  completedProjects: number;
  ongoingProjects: number;
  draftProjects: number;
  totalStudents: number;
  evaluations: number;
}

export interface TeacherDashboardStats {
  subjects: number;
  students: number;
  evaluationsCompleted: number;
  evaluationsPending: number;
}
