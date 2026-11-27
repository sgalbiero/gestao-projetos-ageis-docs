import { CreateStudentAccountPanel } from './CreateStudentAccountPanel.js';
import { useAdminStudentController } from './use-admin-student-controller.js';

interface AdminStudentAccountsFeatureProps {
  visible: boolean;
}

export function AdminStudentAccountsFeature({ visible }: AdminStudentAccountsFeatureProps) {
  const controller = useAdminStudentController();
  if (!visible) return null;
  return (
    <CreateStudentAccountPanel
      catalog={controller.catalog}
      catalogError={controller.catalogError}
      catalogLoading={controller.catalogLoading}
      createBusy={controller.createBusy}
      feedback={controller.createFeedback}
      onCreate={controller.createStudent}
      onRetryCatalog={controller.refreshCatalog}
    />
  );
}
