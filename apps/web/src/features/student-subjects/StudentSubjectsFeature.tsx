import { StudentSubjectsPanel } from './StudentSubjectsPanel.js';
import { useStudentSubjectsController } from './use-student-subjects-controller.js';
import type { StudentSubjectsResponse } from '@gestao/shared';

interface StudentSubjectsFeatureProps {
  visible: boolean;
  onOpenSubject: (subject: StudentSubjectsResponse[number]) => void;
}

export function StudentSubjectsFeature({ visible, onOpenSubject }: StudentSubjectsFeatureProps) {
  const controller = useStudentSubjectsController(visible);
  if (!visible) return null;
  return (
    <StudentSubjectsPanel
      subjects={controller.subjects}
      loading={controller.loading}
      error={controller.error}
      onRefresh={controller.refresh}
      onOpenSubject={onOpenSubject}
    />
  );
}
