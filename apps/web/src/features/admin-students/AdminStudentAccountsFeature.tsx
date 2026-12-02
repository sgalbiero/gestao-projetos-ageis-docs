import { Stack } from '@mui/material';

import { CreateStudentAccountPanel } from './CreateStudentAccountPanel.js';
import { RecentAccountOperations } from './RecentAccountOperations.js';
import { useAdminStudentController } from './use-admin-student-controller.js';

interface AdminStudentAccountsFeatureProps {
  visible: boolean;
}

export function AdminStudentAccountsFeature({ visible }: AdminStudentAccountsFeatureProps) {
  const controller = useAdminStudentController();
  if (!visible) return null;
  return (
    <Stack spacing={3}>
      <RecentAccountOperations
        accounts={controller.accounts}
        query={controller.accountsQuery}
        loading={controller.accountsLoading}
        error={controller.accountsError}
        busy={controller.operationBusy}
        feedback={controller.operationFeedback}
        passwordReset={controller.passwordReset}
        onQuery={controller.refreshAccounts}
        onDisable={controller.disableAccount}
        onReset={controller.createPasswordReset}
      />
      <CreateStudentAccountPanel
        catalog={controller.catalog}
        catalogError={controller.catalogError}
        catalogLoading={controller.catalogLoading}
        createBusy={controller.createBusy}
        feedback={controller.createFeedback}
        onCreate={controller.createStudent}
        onRetryCatalog={controller.refreshCatalog}
      />
    </Stack>
  );
}
