import { useCallback, useEffect, useRef, useState } from 'react';

import {
  type AdminAccount,
  type AdminAccountListQuery,
  type AdminAccountListResponse,
  type AdminCatalogOptionsResponse,
  type CreateStudentAccountRequest,
} from '@gestao/shared';

import * as adminStudentsApi from '../../services/admin-students-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { type Feedback } from '../../shared/feedback.js';

const INITIAL_ACCOUNT_QUERY: AdminAccountListQuery = { page: 1, pageSize: 20 };

export function useAdminStudentController() {
  const [catalog, setCatalog] = useState<AdminCatalogOptionsResponse>();
  const [catalogError, setCatalogError] = useState<string>();
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [accounts, setAccounts] = useState<AdminAccountListResponse>();
  const [accountsQuery, setAccountsQuery] = useState(INITIAL_ACCOUNT_QUERY);
  const [accountsError, setAccountsError] = useState<string>();
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [createBusy, setCreateBusy] = useState(false);
  const [createFeedback, setCreateFeedback] = useState<Feedback>();
  const [operationBusy, setOperationBusy] = useState<{
    accountId: string;
    action: 'disable' | 'reset';
  }>();
  const [operationFeedback, setOperationFeedback] = useState<Feedback>();
  const [passwordReset, setPasswordReset] = useState<
    (adminStudentsApi.PasswordResetGrant & { accountId: string }) | undefined
  >();
  const submission = useRef<{ fingerprint: string; key: string } | undefined>(undefined);
  const mounted = useRef(false);
  const catalogRequest = useRef(0);
  const accountsRequest = useRef(0);
  const accountsQueryRef = useRef(INITIAL_ACCOUNT_QUERY);
  const createInFlight = useRef(false);

  const refreshCatalog = useCallback(async () => {
    const request = ++catalogRequest.current;
    setCatalogLoading(true);
    setCatalogError(undefined);
    try {
      const value = await adminStudentsApi.loadAdminCatalogOptions();
      if (mounted.current && request === catalogRequest.current) setCatalog(value);
    } catch (error) {
      if (mounted.current && request === catalogRequest.current)
        setCatalogError(userMessage(error));
    } finally {
      if (mounted.current && request === catalogRequest.current) setCatalogLoading(false);
    }
  }, []);

  const refreshAccounts = useCallback(async (next?: AdminAccountListQuery) => {
    const query = next ?? accountsQueryRef.current;
    accountsQueryRef.current = query;
    setAccountsQuery(query);
    const request = ++accountsRequest.current;
    setAccountsLoading(true);
    setAccountsError(undefined);
    try {
      const value = await adminStudentsApi.loadAdminAccounts(query);
      if (mounted.current && request === accountsRequest.current) setAccounts(value);
    } catch (error) {
      if (mounted.current && request === accountsRequest.current)
        setAccountsError(userMessage(error));
    } finally {
      if (mounted.current && request === accountsRequest.current) setAccountsLoading(false);
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    queueMicrotask(() => {
      void refreshCatalog();
      void refreshAccounts();
    });
    return () => {
      mounted.current = false;
      catalogRequest.current += 1;
      accountsRequest.current += 1;
    };
  }, [refreshAccounts, refreshCatalog]);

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
        setPasswordReset(undefined);
        setOperationFeedback(undefined);
        void refreshAccounts({ ...accountsQueryRef.current, page: 1 });
        return true;
      }
      return false;
    } catch (error) {
      if (mounted.current) setCreateFeedback({ severity: 'error', message: userMessage(error) });
      return false;
    } finally {
      createInFlight.current = false;
      if (mounted.current) setCreateBusy(false);
    }
  }

  async function createPasswordReset(account: AdminAccount) {
    if (operationBusy || account.status !== 'ACTIVE') return;
    setOperationBusy({ accountId: account.id, action: 'reset' });
    setOperationFeedback(undefined);
    setPasswordReset(undefined);
    try {
      const grant = await adminStudentsApi.createPasswordReset(account.id);
      if (mounted.current) {
        setPasswordReset({ ...grant, accountId: account.id });
        setOperationFeedback({
          severity: 'success',
          message: 'Reset criado. Entregue o token pelo canal externo autorizado.',
        });
      }
    } catch (error) {
      if (mounted.current) setOperationFeedback({ severity: 'error', message: userMessage(error) });
    } finally {
      if (mounted.current) setOperationBusy(undefined);
    }
  }

  async function disableAccount(account: AdminAccount) {
    if (operationBusy || account.status !== 'ACTIVE') return;
    setOperationBusy({ accountId: account.id, action: 'disable' });
    setOperationFeedback(undefined);
    try {
      await adminStudentsApi.disableAccount(account.id, account.version);
      if (mounted.current) {
        setAccounts((current) =>
          current
            ? {
                ...current,
                items: current.items.map((item) =>
                  item.id === account.id
                    ? { ...item, status: 'DISABLED', version: item.version + 1 }
                    : item,
                ),
              }
            : current,
        );
        setPasswordReset(undefined);
        setOperationFeedback({
          severity: 'success',
          message: 'Conta desabilitada e sessões ativas revogadas.',
        });
      }
    } catch (error) {
      if (mounted.current) setOperationFeedback({ severity: 'error', message: userMessage(error) });
    } finally {
      if (mounted.current) setOperationBusy(undefined);
    }
  }

  return {
    accounts,
    accountsError,
    accountsLoading,
    accountsQuery,
    catalog,
    catalogError,
    catalogLoading,
    createBusy,
    createFeedback,
    createStudent,
    createPasswordReset,
    disableAccount,
    operationBusy,
    operationFeedback,
    passwordReset,
    refreshAccounts,
    refreshCatalog,
  };
}
