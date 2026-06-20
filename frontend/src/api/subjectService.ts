import client from './client';
import type { Subject } from '../types';

export const getSubjects = () => client.get<Subject[]>('/api/subjects');

export const createSubject = (name: string, description?: string) =>
  client.post<Subject>('/api/subjects', { name, description });
