import client from './client';
import type { SubjectReport } from '../types';

export const getReports = () => client.get<SubjectReport[]>('/api/reports');
