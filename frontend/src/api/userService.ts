import client from './client';
import type { Teacher } from '../types';

export const getTeachers = () => client.get<Teacher[]>('/api/users/teachers');

export const registerTeacher = (data: { name: string; email: string; password: string }) =>
  client.post('/api/users/register', { ...data, role: 'teacher' });

export const deleteUser = (id: string) => client.delete(`/api/users/${id}`);
