import type {
  AdminCatalogOptionsResponse,
  AdminAccountListQuery,
  AdminAccountListResponse,
  AdminClassGroupListQuery,
  AdminClassGroupListResponse,
  AdminClassGroupDetail,
  RenameAdminClassGroupRequest,
  RenameAdminClassGroupResponse,
  ChangePasswordRequest,
  ConsumePasswordResetRequest,
  CreateStudentAccountRequest,
  CreateStudentAccountResponse,
  Identity,
  DisableAccountRequest,
  LoginRequest,
  ProfessorClassesResponse,
  StudentSubjectsResponse,
  AcademicRecordResponse,
  SaveGradeRequest,
  SaveInterdisciplinaryGradeRequest,
  AttendanceBatchRequest,
} from '@gestao/shared';

export type AuthenticationResult =
  | { status: 'authenticated'; identity: Identity }
  | { status: 'invalid' }
  | { status: 'rate-limited'; retryAfterSeconds: number };

export type ServiceResult<T> =
  | { status: 'ok'; value: T }
  | { status: 'forbidden' | 'not-found' | 'duplicate' | 'conflict' | 'invalid' };

export interface AccessService {
  authenticate(input: LoginRequest): Promise<AuthenticationResult>;
  getIdentity(accountId: string, activeRole?: Identity['role']): Promise<Identity | undefined>;
  changePassword(accountId: string, input: ChangePasswordRequest): Promise<ServiceResult<Identity>>;
  getAdminCatalogOptions(actor: Identity): Promise<ServiceResult<AdminCatalogOptionsResponse>>;
  listAdminAccounts(
    actor: Identity,
    input: AdminAccountListQuery,
  ): Promise<ServiceResult<AdminAccountListResponse>>;
  listAdminClassGroups(
    actor: Identity,
    input: AdminClassGroupListQuery,
  ): Promise<ServiceResult<AdminClassGroupListResponse>>;
  getAdminClassGroup(
    actor: Identity,
    classGroupId: string,
  ): Promise<ServiceResult<AdminClassGroupDetail>>;
  renameAdminClassGroup(
    actor: Identity,
    classGroupId: string,
    input: RenameAdminClassGroupRequest,
    correlationId: string,
  ): Promise<ServiceResult<RenameAdminClassGroupResponse>>;
  createStudentAccount(
    actor: Identity,
    idempotencyKey: string,
    input: CreateStudentAccountRequest,
    correlationId: string,
  ): Promise<ServiceResult<CreateStudentAccountResponse>>;
  disableAccount(
    actor: Identity,
    accountId: string,
    input: DisableAccountRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>>;
  createPasswordReset(
    actor: Identity,
    accountId: string,
    correlationId: string,
  ): Promise<ServiceResult<{ token: string; expiresAt: string }>>;
  consumePasswordReset(
    input: ConsumePasswordResetRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>>;
  getStudentSelf(accountId: string): Promise<ServiceResult<unknown>>;
  getStudentSubjects(accountId: string): Promise<ServiceResult<StudentSubjectsResponse>>;
  getProfessorClasses(
    accountId: string,
    activeRole?: Extract<Identity['role'], 'PROFESSOR' | 'COORDINATOR'>,
  ): Promise<ServiceResult<ProfessorClassesResponse>>;
  getStudentAcademicRecord(
    accountId: string,
    offeringId: string,
  ): Promise<ServiceResult<AcademicRecordResponse>>;
  saveGrade(
    actor: Identity,
    offeringId: string,
    input: SaveGradeRequest,
    correlationId: string,
  ): Promise<ServiceResult<AcademicRecordResponse | undefined>>;
  saveInterdisciplinaryGrade(
    actor: Identity,
    classGroupId: string,
    input: SaveInterdisciplinaryGradeRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>>;
  saveAttendanceBatch(
    actor: Identity,
    offeringId: string,
    input: AttendanceBatchRequest,
    correlationId: string,
  ): Promise<ServiceResult<undefined>>;
}
