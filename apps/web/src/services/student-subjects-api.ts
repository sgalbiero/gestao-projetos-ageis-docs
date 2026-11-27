import { studentSubjectsResponseSchema, type StudentSubjectsResponse } from '@gestao/shared';

import { get } from './http-client.js';

export async function loadSubjects(): Promise<StudentSubjectsResponse> {
  return studentSubjectsResponseSchema.parse(await get('/api/v1/students/me/subjects'));
}
