import client from './client';
import type { EvaluationMeasure } from '../types';

export const getMeasures = (subjectId: string) =>
  client.get<EvaluationMeasure[]>(`/api/evaluation-measures/subject/${subjectId}`);

export const saveMeasures = (subjectId: string, measures: EvaluationMeasure[]) =>
  client.post<EvaluationMeasure[]>(`/api/evaluation-measures/subject/${subjectId}`, { measures });
