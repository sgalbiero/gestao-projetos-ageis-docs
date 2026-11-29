import { ProfessorClassesPanel } from './ProfessorClassesPanel.js';
import { useProfessorClassesController } from './use-professor-classes-controller.js';

interface ProfessorClassesFeatureProps {
  visible: boolean;
  role: 'PROFESSOR' | 'COORDINATOR';
}

export function ProfessorClassesFeature({ visible, role }: ProfessorClassesFeatureProps) {
  const controller = useProfessorClassesController(visible);
  if (!visible) return null;

  return (
    <ProfessorClassesPanel
      classes={controller.classes}
      loading={controller.loading}
      error={controller.error}
      onRefresh={controller.refresh}
      role={role}
    />
  );
}
