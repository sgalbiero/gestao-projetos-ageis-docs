import { professorClassesResponseSchema, type ProfessorClassesResponse } from '@gestao/shared';

import { get } from './http-client.js';

export async function loadProfessorClasses(): Promise<ProfessorClassesResponse> {
  return professorClassesResponseSchema.parse(await get('/api/v1/professors/me/classes'));
}
