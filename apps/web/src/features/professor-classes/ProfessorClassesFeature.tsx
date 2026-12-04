import { useState } from 'react';

import { ProfessorClassesPanel } from './ProfessorClassesPanel.js';
import { ProfessorClassDetailPage } from './ProfessorClassDetailPage.js';
import { useProfessorClassesController } from './use-professor-classes-controller.js';

interface ProfessorClassesFeatureProps {
  visible: boolean;
  role: 'PROFESSOR' | 'COORDINATOR';
}

export function ProfessorClassesFeature({ visible, role }: ProfessorClassesFeatureProps) {
  const controller = useProfessorClassesController(visible);
  const [selectedOfferingId, setSelectedOfferingId] = useState<string>();

  if (!visible) return null;

  const selected = controller.classes
    ?.flatMap((classGroup) => classGroup.subjects.map((subject) => ({ classGroup, subject })))
    .find(({ subject }) => subject.offeringId === selectedOfferingId);

  if (role === 'PROFESSOR' && selected) {
    return (
      <ProfessorClassDetailPage
        classGroup={selected.classGroup}
        subject={selected.subject}
        onBack={() => {
          setSelectedOfferingId(undefined);
        }}
        onRefresh={controller.refresh}
      />
    );
  }

  return (
    <ProfessorClassesPanel
      classes={controller.classes}
      loading={controller.loading}
      error={controller.error}
      onRefresh={controller.refresh}
      role={role}
      onOpenOffering={setSelectedOfferingId}
    />
  );
}
