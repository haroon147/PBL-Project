import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import * as subjectService from '../api/subjectService';
import type { Subject } from '../types';

/** Subjects the current teacher created (as opposed to ones they're merely assigned to evaluate). */
export const useOwnedSubjects = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await subjectService.getSubjects();
      const owned = res.data.filter((s) => s.createdBy?._id === user?._id);
      setSubjects(owned);
      return owned;
    } catch (error) {
      toast.error('Failed to load subjects');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { subjects, setSubjects, loading, refetch };
};
