import { useCallback, useEffect, useRef, useState } from 'react';

import { type AdminCatalogOptionsResponse, type CreateStudentAccountRequest } from '@gestao/shared';

import * as adminStudentsApi from '../../services/admin-students-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { type Feedback } from '../../shared/feedback.js';

const INITIAL_ACCOUNT_VERSION = 1;

export function useAdminStudentController() {
  const [catalog, setCatalog] = useState<AdminCatalogOptionsResponse>();
  const [catalogError, setCatalogError] = useState<string>();
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [createBusy, setCreateBusy] = useState(false);
  const [createFeedback, setCreateFeedback] = useState<Feedback>();
  const [operationBusy, setOperationBusy] = useState<'disable' | 'reset'>();
  const [operationFeedback, setOperationFeedback] = useState<Feedback>();
  const [passwordReset, setPasswordReset] = useState<adminStudentsApi.PasswordResetGrant>();
  const [recentAccount, setRecentAccount] = useState<{
    id: string;
    login: string;
    name: string;
    status: 'ACTIVE' | 'DISABLED';
    version: number;
  }>();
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
      const created = await adminStudentsApi.createStudentAccount(input, submission.current.key);
      submission.current = undefined;
      if (mounted.current) {
        setRecentAccount({
          id: created.account.id,
          login: input.login,
          name: created.account.name,
          status: 'ACTIVE',
          version: INITIAL_ACCOUNT_VERSION,
        });
        setPasswordReset(undefined);
        setOperationFeedback(undefined);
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

  async function createPasswordReset() {
    if (!recentAccount || operationBusy || recentAccount.status !== 'ACTIVE') return;
    setOperationBusy('reset');
    setOperationFeedback(undefined);
    setPasswordReset(undefined);
    try {
      const grant = await adminStudentsApi.createPasswordReset(recentAccount.id);
      if (mounted.current) {
        setPasswordReset(grant);
        setOperationFeedback({
          severity: 'success',
          message: 'Reset criado. Entregue o token pelo canal externo autorizado.',
        });
      }
    } catch (error) {
      if (mounted.current) {
        setOperationFeedback({ severity: 'error', message: userMessage(error) });
      }
    } finally {
      if (mounted.current) setOperationBusy(undefined);
    }
  }

  async function disableRecentAccount() {
    if (!recentAccount || operationBusy || recentAccount.status !== 'ACTIVE') return;
    setOperationBusy('disable');
    setOperationFeedback(undefined);
    try {
      await adminStudentsApi.disableAccount(recentAccount.id, recentAccount.version);
      if (mounted.current) {
        setRecentAccount({
          ...recentAccount,
          status: 'DISABLED',
          version: recentAccount.version + 1,
        });
        setPasswordReset(undefined);
        setOperationFeedback({
          severity: 'success',
          message: 'Conta desabilitada e sessões ativas revogadas.',
        });
      }
    } catch (error) {
      if (mounted.current) {
        setOperationFeedback({ severity: 'error', message: userMessage(error) });
      }
    } finally {
      if (mounted.current) setOperationBusy(undefined);
    }
  }

  return {
    catalog,
    catalogError,
    catalogLoading,
    createBusy,
    createFeedback,
    createStudent,
    createPasswordReset,
    disableRecentAccount,
    operationBusy,
    operationFeedback,
    passwordReset,
    recentAccount,
    refreshCatalog,
  };
}
