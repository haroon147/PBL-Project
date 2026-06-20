import client from './client';
import type { AdminDashboardStats, Subject, Teacher } from '../types';

export const getDashboard = () => client.get<AdminDashboardStats>('/api/admin/dashboard');

export const getSubjects = () => client.get<Subject[]>('/api/admin/subjects');

export const getTeachers = () => client.get<Teacher[]>('/api/admin/teachers');

export const assignTeachers = (
  subjectId: string,
  payload: { teachers: { teacherId: string }[]; evaluationStartDate: string; evaluationEndDate: string }
) => client.post<Subject>(`/api/admin/subjects/${subjectId}/assign-teachers`, payload);

export const removeTeacherAssignment = (subjectId: string, teacherId: string) =>
  client.delete<Subject>(`/api/admin/subjects/${subjectId}/teachers/${teacherId}`);
