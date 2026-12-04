import { useEffect, useRef, useState } from 'react';

import { Stack } from '@mui/material';
import type { StudentSubjectsResponse } from '@gestao/shared';

import { AccountSummary } from '../features/access/AccountSummary.js';
import { LoginForm } from '../features/access/LoginForm.js';
import { PasswordChangeForm } from '../features/access/PasswordChangeForm.js';
import { RoleModulesOverview } from '../features/access/RoleModulesOverview.js';
import { useAccessSession } from '../features/access/use-access-session.js';
import { AdminStudentAccountsFeature } from '../features/admin-students/AdminStudentAccountsFeature.js';
import { AdminAcademicStructureFeature } from '../features/admin-academic/AdminAcademicStructureFeature.js';
import { ProfessorClassesFeature } from '../features/professor-classes/ProfessorClassesFeature.js';
import {
  AdminScholarshipsFeature,
  FinanceChargesFeature,
  StudentChargesFeature,
} from '../features/finance/FinancialFeatures.js';
import { StudentSubjectsFeature } from '../features/student-subjects/StudentSubjectsFeature.js';
import { SubjectDetailPage } from '../features/student-subjects/SubjectDetailPage.js';
import { AboutPage } from './AboutPage.js';
import { AppShell, type Page } from './AppShell.js';

export function App() {
  const [page, setPage] = useState<Page>('access');
  const [selectedSubject, setSelectedSubject] = useState<StudentSubjectsResponse[number]>();
  const session = useAccessSession();
  const identityContext = session.identity
    ? `${session.identity.id}:${session.identity.role}`
    : undefined;
  const previousIdentityContext = useRef(identityContext);
  const studentSubjectListVisible = page === 'subjects';
  const realProfessorAcademicPage = page === 'classes';

  useEffect(() => {
    if (previousIdentityContext.current === identityContext) return;
    const previousIdentityId = previousIdentityContext.current?.split(':')[0];
    previousIdentityContext.current = identityContext;
    setSelectedSubject(undefined);
    if (session.identity && previousIdentityId === session.identity.id) {
      setPage(
        session.identity.role === 'COORDINATOR'
          ? 'coordinator-interdisciplinary'
          : session.identity.role === 'PROFESSOR'
            ? 'classes'
            : 'access',
      );
      return;
    }
    setPage('access');
  }, [identityContext, session.identity]);

  function navigate(nextPage: Page) {
    if (nextPage === 'subjects') {
      setSelectedSubject(undefined);
    }
    setPage(nextPage);
  }

  return (
    <AppShell identity={session.identity} page={page} onNavigate={navigate}>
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
              onRoleChange={session.switchRole}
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
            <RoleModulesOverview role={session.identity.role} onNavigate={navigate} />
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'ADMIN' && (
            <>
              <AdminStudentAccountsFeature visible={page === 'admin-accounts'} />
              <AdminScholarshipsFeature visible={page === 'admin-scholarships'} />
              {page === 'admin-academic' && <AdminAcademicStructureFeature />}
            </>
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'STUDENT' && (
            <>
              <StudentSubjectsFeature
                visible={studentSubjectListVisible}
                onOpenSubject={(subject) => {
                  setSelectedSubject(subject);
                  setPage('subject-detail');
                }}
              />
              {page === 'subject-detail' && selectedSubject && (
                <SubjectDetailPage
                  subject={selectedSubject}
                  onBack={() => {
                    navigate('subjects');
                  }}
                />
              )}
              <StudentChargesFeature visible={page === 'student-billing'} />
            </>
          )}
          {!session.identity.mustChangePassword &&
            ['PROFESSOR', 'COORDINATOR'].includes(session.identity.role) && (
              <>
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
          {!session.identity.mustChangePassword && session.identity.role === 'FINANCE' && (
            <FinanceChargesFeature visible={page === 'finance-billing'} />
          )}
        </Stack>
      )}
    </AppShell>
  );
}
