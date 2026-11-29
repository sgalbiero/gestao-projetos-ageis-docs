import { useCallback, useEffect, useRef, useState } from 'react';

import { type ProfessorClassesResponse } from '@gestao/shared';

import { loadProfessorClasses } from '../../services/professor-classes-api.js';
import { userMessage } from '../../shared/errors/user-message.js';

export function useProfessorClassesController(enabled: boolean) {
  const [classes, setClasses] = useState<ProfessorClassesResponse>();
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
      const value = await loadProfessorClasses();
      if (mounted.current) setClasses(value);
    } catch (reason) {
      if (mounted.current) setError(userMessage(reason));
    } finally {
      refreshInFlight.current = false;
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (enabled && classes === undefined && !refreshInFlight.current) void refresh();
  }, [classes, enabled, refresh]);

  return { classes, error, loading, refresh };
}
