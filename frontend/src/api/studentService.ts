import client from './client';
import type { Student } from '../types';

export const getStudentsBySubject = (subjectId: string) =>
  client.get<Student[]>(`/api/students/subject/${subjectId}`);

export const bulkCreateStudents = (subjectId: string, students: Student[]) =>
  client.post<{ added: number; errors: string[]; students: Student[] }>('/api/students/bulk', {
    subjectId,
    students,
  });

export const deleteStudent = (id: string) => client.delete(`/api/students/${id}`);
