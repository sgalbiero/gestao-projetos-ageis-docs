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
import { ProfessorClassesShortcut } from '../features/professor-classes/ProfessorClassesShortcut.js';
import {
  AdminScholarshipsFeature,
  FinanceChargesFeature,
  StudentChargesFeature,
} from '../features/finance/FinancialFeatures.js';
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
  const identityContext = session.identity
    ? `${session.identity.id}:${session.identity.role}`
    : undefined;
  const previousIdentityContext = useRef(identityContext);
  const modulePage = modulePages[page];
  const realStudentAcademicPage = ['subjects', 'student-results', 'student-attendance'].includes(
    page,
  );
  const studentSubjectListVisible =
    page === 'subjects' ||
    ((page === 'student-results' || page === 'student-attendance') && !selectedSubject);
  const realProfessorAcademicPage = [
    'classes',
    'professor-grades',
    'professor-attendance',
  ].includes(page);
  const realFinancialPage = ['finance-billing', 'admin-scholarships', 'student-billing'].includes(
    page,
  );

  useEffect(() => {
    if (previousIdentityContext.current === identityContext) return;
    previousIdentityContext.current = identityContext;
    setSelectedSubject(undefined);
    setPage('access');
  }, [identityContext]);

  function navigate(nextPage: Page) {
    if (['subjects', 'student-results', 'student-attendance'].includes(nextPage)) {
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
              <AdminStudentAccountsFeature
                visible={page === 'access' || page === 'admin-accounts'}
              />
              <AdminScholarshipsFeature visible={page === 'admin-scholarships'} />
              {page === 'admin-academic' && <AdminAcademicStructureFeature />}
            </>
          )}
          {!session.identity.mustChangePassword && session.identity.role === 'STUDENT' && (
            <>
              {page === 'access' && (
                <StudentSubjectsShortcut
                  onOpen={() => {
                    navigate('subjects');
                  }}
                />
              )}
              <StudentSubjectsFeature
                visible={studentSubjectListVisible}
                onOpenSubject={(subject) => {
                  const subjectPage =
                    page === 'student-results'
                      ? 'student-results'
                      : page === 'student-attendance'
                        ? 'student-attendance'
                        : 'subject-detail';
                  setSelectedSubject(subject);
                  setPage(subjectPage);
                }}
              />
              {page === 'subject-detail' && selectedSubject && (
                <SubjectDetailPage
                  subject={selectedSubject}
                  view="overview"
                  onBack={() => {
                    navigate('subjects');
                  }}
                  onOpenGrades={() => {
                    setPage('student-results');
                  }}
                  onOpenAttendance={() => {
                    setPage('student-attendance');
                  }}
                />
              )}
              {page === 'student-results' && selectedSubject && (
                <SubjectDetailPage
                  subject={selectedSubject}
                  view="grades"
                  onBack={() => {
                    setPage('subject-detail');
                  }}
                  onOpenGrades={() => {
                    setPage('student-results');
                  }}
                  onOpenAttendance={() => {
                    setPage('student-attendance');
                  }}
                />
              )}
              {page === 'student-attendance' && selectedSubject && (
                <SubjectDetailPage
                  subject={selectedSubject}
                  view="attendance"
                  onBack={() => {
                    setPage('subject-detail');
                  }}
                  onOpenGrades={() => {
                    setPage('student-results');
                  }}
                  onOpenAttendance={() => {
                    setPage('student-attendance');
                  }}
                />
              )}
              <StudentChargesFeature visible={page === 'student-billing'} />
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
          {!session.identity.mustChangePassword && session.identity.role === 'FINANCE' && (
            <FinanceChargesFeature visible={page === 'finance-billing'} />
          )}
          {!session.identity.mustChangePassword &&
            modulePage &&
            page !== 'admin-academic' &&
            !realStudentAcademicPage &&
            !realProfessorAcademicPage &&
            !realFinancialPage && <DemonstrationModulePage key={page} {...modulePage} />}
        </Stack>
      )}
    </AppShell>
  );
}
