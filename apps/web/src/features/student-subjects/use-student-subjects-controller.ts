import { useCallback, useEffect, useRef, useState } from 'react';

import { type StudentSubjectsResponse } from '@gestao/shared';

import { loadSubjects } from '../../services/student-subjects-api.js';
import { userMessage } from '../../shared/errors/user-message.js';

export function useStudentSubjectsController(enabled: boolean) {
  const [subjects, setSubjects] = useState<StudentSubjectsResponse>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const mounted = useRef(false);
  const refreshInFlight = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    setLoading(true);
    setError(undefined);
    try {
      const value = await loadSubjects();
      if (mounted.current) setSubjects(value);
    } catch (reason) {
      if (mounted.current) setError(userMessage(reason));
    } finally {
      refreshInFlight.current = false;
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled && subjects === undefined && !refreshInFlight.current) {
      void refresh();
    }
  }, [enabled, refresh, subjects]);

  return { error, loading, refresh, subjects };
}
