import { useState } from 'react';

import { Stack } from '@mui/material';

import { AccountSummary } from '../features/access/AccountSummary.js';
import { LoginForm } from '../features/access/LoginForm.js';
import { PasswordChangeForm } from '../features/access/PasswordChangeForm.js';
import { useAccessSession } from '../features/access/use-access-session.js';
import { AdminStudentAccountsFeature } from '../features/admin-students/AdminStudentAccountsFeature.js';
import { StudentSubjectsFeature } from '../features/student-subjects/StudentSubjectsFeature.js';
import { AboutPage } from './AboutPage.js';
import { AppShell, type Page } from './AppShell.js';

export function App() {
  const [page, setPage] = useState<Page>('access');
  const session = useAccessSession();

  return (
    <AppShell onNavigate={setPage}>
      {page === 'about' && <AboutPage />}
      {page === 'access' && !session.identity && (
        <LoginForm busy={session.loginBusy} error={session.loginError} onSubmit={session.signIn} />
      )}
      {session.identity && (
        <Stack spacing={3}>
          {page === 'access' && (
            <AccountSummary
              accessBusy={session.accessBusy}
              identity={session.identity}
              logoutBusy={session.logoutBusy}
              logoutError={session.logoutError}
              feedback={session.identity.mustChangePassword ? undefined : session.passwordFeedback}
              onLogout={session.signOut}
            />
          )}
          {page === 'access' && session.identity.mustChangePassword && (
            <PasswordChangeForm
              busy={session.passwordBusy}
              disabled={session.accessBusy}
              feedback={session.passwordFeedback}
              onSubmit={session.updatePassword}
            />
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'ADMIN' && (
            <AdminStudentAccountsFeature visible={page === 'access'} />
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'STUDENT' && (
            <StudentSubjectsFeature visible={page === 'access'} />
          )}
        </Stack>
      )}
    </AppShell>
  );
}
