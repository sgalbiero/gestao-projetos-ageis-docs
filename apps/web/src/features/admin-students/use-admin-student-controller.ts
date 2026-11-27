import { useCallback, useEffect, useRef, useState } from 'react';

import { type AdminCatalogOptionsResponse, type CreateStudentAccountRequest } from '@gestao/shared';

import * as adminStudentsApi from '../../services/admin-students-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { type Feedback } from '../../shared/feedback.js';

export function useAdminStudentController() {
  const [catalog, setCatalog] = useState<AdminCatalogOptionsResponse>();
  const [catalogError, setCatalogError] = useState<string>();
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [createBusy, setCreateBusy] = useState(false);
  const [createFeedback, setCreateFeedback] = useState<Feedback>();
  const submission = useRef<{ fingerprint: string; key: string } | undefined>(undefined);
  const mounted = useRef(false);
  const catalogRequest = useRef(0);
  const createInFlight = useRef(false);

  const refreshCatalog = useCallback(async () => {
    const request = ++catalogRequest.current;
    setCatalogLoading(true);
    setCatalogError(undefined);
    try {
      const value = await adminStudentsApi.loadAdminCatalogOptions();
      if (mounted.current && request === catalogRequest.current) setCatalog(value);
    } catch (error) {
      if (mounted.current && request === catalogRequest.current) {
        setCatalogError(userMessage(error));
      }
    } finally {
      if (mounted.current && request === catalogRequest.current) setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const request = ++catalogRequest.current;
    void adminStudentsApi
      .loadAdminCatalogOptions()
      .then((value) => {
        if (mounted.current && request === catalogRequest.current) setCatalog(value);
      })
      .catch((error: unknown) => {
        if (mounted.current && request === catalogRequest.current) {
          setCatalogError(userMessage(error));
        }
      })
      .finally(() => {
        if (mounted.current && request === catalogRequest.current) setCatalogLoading(false);
      });
    return () => {
      mounted.current = false;
      catalogRequest.current += 1;
    };
  }, []);

  async function createStudent(input: CreateStudentAccountRequest) {
    if (createInFlight.current) return false;
    createInFlight.current = true;
    setCreateBusy(true);
    setCreateFeedback(undefined);
    const fingerprint = JSON.stringify(input);
    if (submission.current?.fingerprint !== fingerprint) {
      submission.current = { fingerprint, key: crypto.randomUUID() };
    }
    try {
      await adminStudentsApi.createStudentAccount(input, submission.current.key);
      submission.current = undefined;
      if (mounted.current) {
        setCreateFeedback({ severity: 'success', message: 'Conta de aluno criada.' });
        return true;
      }
      return false;
    } catch (error) {
      if (mounted.current) {
        setCreateFeedback({ severity: 'error', message: userMessage(error) });
      }
      return false;
    } finally {
      createInFlight.current = false;
      if (mounted.current) setCreateBusy(false);
    }
  }

  return {
    catalog,
    catalogError,
    catalogLoading,
    createBusy,
    createFeedback,
    createStudent,
    refreshCatalog,
  };
}
