import {
  academicRecordResponseSchema,
  studentSubjectsResponseSchema,
  type AcademicRecordResponse,
  type StudentSubjectsResponse,
} from '@gestao/shared';

import { get } from './http-client.js';

export async function loadSubjects(): Promise<StudentSubjectsResponse> {
  return studentSubjectsResponseSchema.parse(await get('/api/v1/students/me/subjects'));
}

export async function loadAcademicRecord(offeringId: string): Promise<AcademicRecordResponse> {
  return academicRecordResponseSchema.parse(
    await get(`/api/v1/students/me/subject-offerings/${offeringId}/academic-record`),
  );
}
