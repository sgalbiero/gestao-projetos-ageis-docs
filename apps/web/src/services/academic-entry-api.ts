import type { AttendanceBatchRequest, SaveGradeRequest } from '@gestao/shared';
import { mutate } from './http-client.js';
export async function saveGrade(offeringId: string, input: SaveGradeRequest) {
  await mutate(`/api/v1/academic/subject-offerings/${offeringId}/grades`, 'PUT', input);
}
export async function saveAttendance(offeringId: string, input: AttendanceBatchRequest) {
  await mutate(
    `/api/v1/academic/subject-offerings/${offeringId}/attendance-batches`,
    'POST',
    input,
  );
}
