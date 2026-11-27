import { StudentSubjectsPanel } from './StudentSubjectsPanel.js';
import { useStudentSubjectsController } from './use-student-subjects-controller.js';

interface StudentSubjectsFeatureProps {
  visible: boolean;
}

export function StudentSubjectsFeature({ visible }: StudentSubjectsFeatureProps) {
  const controller = useStudentSubjectsController();
  if (!visible) return null;
  return (
    <StudentSubjectsPanel
      subjects={controller.subjects}
      loading={controller.loading}
      error={controller.error}
      onRefresh={controller.refresh}
    />
  );
}
