import { useState } from 'react';

import { Stack } from '@mui/material';
import type { StudentSubjectsResponse } from '@gestao/shared';

import { AccountSummary } from '../features/access/AccountSummary.js';
import { LoginForm } from '../features/access/LoginForm.js';
import { PasswordChangeForm } from '../features/access/PasswordChangeForm.js';
import { RoleModulesOverview } from '../features/access/RoleModulesOverview.js';
import { useAccessSession } from '../features/access/use-access-session.js';
import { AdminStudentAccountsFeature } from '../features/admin-students/AdminStudentAccountsFeature.js';
import { ProfessorClassesFeature } from '../features/professor-classes/ProfessorClassesFeature.js';
import { ProfessorClassesShortcut } from '../features/professor-classes/ProfessorClassesShortcut.js';
import { StudentSubjectsFeature } from '../features/student-subjects/StudentSubjectsFeature.js';
import { StudentSubjectsShortcut } from '../features/student-subjects/StudentSubjectsShortcut.js';
import { SubjectDetailPage } from '../features/student-subjects/SubjectDetailPage.js';
import { DemonstrationModulePage } from '../shared/layout/DemonstrationModulePage.js';
import { AboutPage } from './AboutPage.js';
import { AppShell, type Page } from './AppShell.js';
import { modulePages } from './module-pages.js';

export function App() {
  const [page, setPage] = useState<Page>('access');
  const [selectedSubject, setSelectedSubject] = useState<StudentSubjectsResponse[number]>();
  const session = useAccessSession();
  const modulePage = modulePages[page];
  const realStudentAcademicPage = ['subjects', 'student-results', 'student-attendance'].includes(
    page,
  );
  const realProfessorAcademicPage = [
    'classes',
    'professor-grades',
    'professor-attendance',
  ].includes(page);

  return (
    <AppShell identity={session.identity} page={page} onNavigate={setPage}>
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
          {page === 'access' && !session.identity.mustChangePassword && (
            <RoleModulesOverview role={session.identity.role} onNavigate={setPage} />
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'ADMIN' && (
            <AdminStudentAccountsFeature visible={page === 'access' || page === 'admin-accounts'} />
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'STUDENT' && (
            <>
              {page === 'access' && (
                <StudentSubjectsShortcut
                  onOpen={() => {
                    setPage('subjects');
                  }}
                />
              )}
              <StudentSubjectsFeature
                visible={realStudentAcademicPage}
                onOpenSubject={(subject) => {
                  setSelectedSubject(subject);
                  setPage('subject-detail');
                }}
              />
              {page === 'subject-detail' && selectedSubject && (
                <SubjectDetailPage
                  subject={selectedSubject}
                  onBack={() => {
                    setPage('subjects');
                  }}
                />
              )}
            </>
          )}
          {!session.identity.mustChangePassword &&
            ['PROFESSOR', 'COORDINATOR'].includes(session.identity.role) && (
              <>
                {page === 'access' && (
                  <ProfessorClassesShortcut
                    role={session.identity.role as 'PROFESSOR' | 'COORDINATOR'}
                    onOpen={() => {
                      setPage(
                        session.identity?.role === 'COORDINATOR'
                          ? 'coordinator-interdisciplinary'
                          : 'classes',
                      );
                    }}
                  />
                )}
                <ProfessorClassesFeature
                  visible={
                    realProfessorAcademicPage ||
                    (session.identity.role === 'COORDINATOR' &&
                      page === 'coordinator-interdisciplinary')
                  }
                  role={session.identity.role as 'PROFESSOR' | 'COORDINATOR'}
                />
              </>
            )}
          {!session.identity.mustChangePassword &&
            modulePage &&
            !realStudentAcademicPage &&
            !realProfessorAcademicPage && <DemonstrationModulePage key={page} {...modulePage} />}
        </Stack>
      )}
    </AppShell>
  );
}
