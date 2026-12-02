import {
  adminClassGroupListResponseSchema,
  adminClassGroupDetailSchema,
  renameAdminClassGroupResponseSchema,
  type AdminClassGroupListQuery,
  type AdminClassGroupListResponse,
  type AdminClassGroupDetail,
  type RenameAdminClassGroupRequest,
  type RenameAdminClassGroupResponse,
} from '@gestao/shared';

import { get, mutate } from './http-client.js';

export async function loadAdminClassGroups(
  input: AdminClassGroupListQuery,
): Promise<AdminClassGroupListResponse> {
  const parameters = new URLSearchParams();
  if (input.query) parameters.set('query', input.query);
  parameters.set('page', String(input.page));
  parameters.set('pageSize', String(input.pageSize));
  return adminClassGroupListResponseSchema.parse(
    await get(`/api/v1/admin/class-groups?${parameters.toString()}`),
  );
}

export async function loadAdminClassGroupDetail(
  classGroupId: string,
): Promise<AdminClassGroupDetail> {
  return adminClassGroupDetailSchema.parse(await get(`/api/v1/admin/class-groups/${classGroupId}`));
}

export async function renameAdminClassGroup(
  classGroupId: string,
  input: RenameAdminClassGroupRequest,
): Promise<RenameAdminClassGroupResponse> {
  return renameAdminClassGroupResponseSchema.parse(
    await mutate(`/api/v1/admin/class-groups/${classGroupId}`, 'PATCH', input),
  );
}
