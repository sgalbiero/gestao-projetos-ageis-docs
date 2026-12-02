import { useRef, useState } from 'react';

import { type Identity } from '@gestao/shared';

import * as accessApi from '../../services/access-api.js';
import { userMessage } from '../../shared/errors/user-message.js';
import { type Feedback } from '../../shared/feedback.js';

export function useAccessSession() {
  const [identity, setIdentity] = useState<Identity>();
  const [accessBusy, setAccessBusy] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string>();
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback>();
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState<string>();
  const accessOperationBusy = useRef(false);

  function beginAccessOperation() {
    if (accessOperationBusy.current) return false;
    accessOperationBusy.current = true;
    setAccessBusy(true);
    return true;
  }

  function finishAccessOperation() {
    accessOperationBusy.current = false;
    setAccessBusy(false);
  }

  async function signIn(loginValue: string, password: string) {
    if (!beginAccessOperation()) return;
    setLoginBusy(true);
    setLoginError(undefined);
    try {
      setIdentity(await accessApi.login(loginValue, password));
    } catch (error) {
      setLoginError(userMessage(error));
    } finally {
      setLoginBusy(false);
      finishAccessOperation();
    }
  }

  async function updatePassword(currentPassword: string, newPassword: string) {
    if (!beginAccessOperation()) return;
    setPasswordBusy(true);
    setPasswordFeedback(undefined);
    try {
      setIdentity(await accessApi.changePassword(currentPassword, newPassword));
      setPasswordFeedback({ severity: 'success', message: 'Senha atualizada.' });
    } catch (error) {
      setPasswordFeedback({ severity: 'error', message: userMessage(error) });
    } finally {
      setPasswordBusy(false);
      finishAccessOperation();
    }
  }

  async function signOut() {
    if (!beginAccessOperation()) return;
    setLogoutBusy(true);
    setLogoutError(undefined);
    try {
      await accessApi.logout();
      setIdentity(undefined);
      setPasswordFeedback(undefined);
    } catch (error) {
      setLogoutError(userMessage(error));
    } finally {
      setLogoutBusy(false);
      finishAccessOperation();
    }
  }

  async function switchRole(role: Identity['role']) {
    if (!beginAccessOperation() || identity?.role === role) return;
    setLogoutError(undefined);
    try {
      setIdentity(await accessApi.switchRole(role));
    } catch (error) {
      setLogoutError(userMessage(error));
    } finally {
      finishAccessOperation();
    }
  }

  return {
    accessBusy,
    identity,
    loginBusy,
    loginError,
    logoutBusy,
    logoutError,
    passwordBusy,
    passwordFeedback,
    signIn,
    signOut,
    switchRole,
    updatePassword,
  };
}
