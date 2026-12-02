import { readFile } from 'node:fs/promises';

import { apiErrorCodeSchema } from '@gestao/shared';
import { describe, expect, it } from 'vitest';

interface Operation {
  parameters?: { $ref?: string }[];
  requestBody?: { content?: { 'application/json'?: { schema?: { $ref?: string } } } };
  responses?: Record<
    string,
    { $ref?: string; content?: { 'application/json'?: { schema?: { $ref?: string } } } }
  >;
}

interface OpenApiDocument {
  paths: Record<string, Record<string, Operation>>;
  components: {
    schemas: Record<
      string,
      {
        additionalProperties?: boolean;
        required?: string[];
        items?: {
          additionalProperties?: boolean;
          required?: string[];
          properties?: Record<string, unknown>;
        };
        properties?: {
          professors?: {
            items?: {
              additionalProperties?: boolean;
              required?: string[];
              properties?: Record<string, unknown>;
            };
          };
          error?: {
            properties?: {
              code?: { enum?: string[] };
              fields?: {
                type?: string;
                items?: { additionalProperties?: boolean; required?: string[] };
              };
            };
          };
        };
      }
    >;
  };
}

const requestSchemas = {
  'post /api/v1/session': 'LoginRequest',
  'post /api/v1/session/password': 'ChangePasswordRequest',
  'post /api/v1/admin/student-accounts': 'CreateStudentAccountRequest',
  'post /api/v1/admin/accounts/{accountId}/disable': 'DisableAccountRequest',
  'post /api/v1/admin/accounts/{accountId}/password-resets': 'CreatePasswordResetRequest',
  'patch /api/v1/admin/class-groups/{classGroupId}': 'RenameAdminClassGroupRequest',
  'post /api/v1/password-resets/consume': 'ConsumePasswordResetRequest',
  'put /api/v1/academic/subject-offerings/{offeringId}/grades': 'SaveGradeRequest',
  'put /api/v1/academic/class-groups/{classGroupId}/interdisciplinary-grades':
    'SaveInterdisciplinaryGradeRequest',
  'post /api/v1/academic/subject-offerings/{offeringId}/attendance-batches':
    'AttendanceBatchRequest',
  'post /api/v1/admin/scholarships': 'GrantScholarshipRequest',
  'post /api/v1/admin/scholarships/{scholarshipId}/revoke': 'RevokeScholarshipRequest',
  'post /api/v1/finance/charges': 'CreateTuitionChargeRequest',
  'post /api/v1/finance/charges/{chargeId}/confirm-payment': 'ChargeMutationRequest',
  'post /api/v1/finance/charges/{chargeId}/cancel': 'CancelChargeRequest',
};

async function loadDocument(): Promise<OpenApiDocument> {
  const content = await readFile(
    new URL('../../../../docs/api/openapi.json', import.meta.url),
    'utf8',
  );
  return JSON.parse(content) as OpenApiDocument;
}

async function implementedOperations() {
  const source = await readFile(new URL('../../src/app.ts', import.meta.url), 'utf8');
  const operations: Record<string, string[]> = {};
  for (const match of source.matchAll(/app\.(get|post|put|patch|delete)\(\s*['`]([^'`]+)['`]/g)) {
    const method = match[1];
    const expressPath = match[2];
    if (!method || !expressPath) continue;
    const openApiPath = expressPath.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
    (operations[openApiPath] ??= []).push(method);
  }
  return Object.fromEntries(
    Object.entries(operations).map(([path, methods]) => [path, methods.sort()]),
  );
}

describe('paridade manual verificável do OpenAPI', () => {
  it('documenta exatamente os métodos e paths implementados', async () => {
    const openapi = await loadDocument();
    const observed = Object.fromEntries(
      Object.entries(openapi.paths).map(([path, operations]) => [
        path,
        Object.keys(operations).sort(),
      ]),
    );
    expect(observed).toEqual(await implementedOperations());
  });

  it('liga cada mutação ao corpo estrito e às defesas de origem/CSRF', async () => {
    const openapi = await loadDocument();
    for (const [signature, schemaName] of Object.entries(requestSchemas)) {
      const [method, path] = signature.split(' ');
      if (!method || !path) throw new Error(`Assinatura inválida: ${signature}`);
      const operation = openapi.paths[path]?.[method];
      expect(operation?.requestBody?.content?.['application/json']?.schema?.$ref).toBe(
        `#/components/schemas/${schemaName}`,
      );
      expect(openapi.components.schemas[schemaName]?.additionalProperties).toBe(false);
      expect(operation?.parameters?.map((item) => item.$ref)).toEqual(
        expect.arrayContaining(['#/components/parameters/Origin', '#/components/parameters/Csrf']),
      );
    }
  });

  it('mantém os códigos de erro iguais ao contrato Zod compartilhado', async () => {
    const openapi = await loadDocument();
    const codes = openapi.components.schemas.ApiError?.properties?.error?.properties?.code?.enum;
    expect(codes).toEqual(apiErrorCodeSchema.options);
  });

  it('documenta os campos de validação e a resposta compartilhada de criação', async () => {
    const openapi = await loadDocument();
    const fields = openapi.components.schemas.ApiError?.properties?.error?.properties?.fields;
    expect(fields).toMatchObject({
      type: 'array',
      items: { additionalProperties: false, required: ['path', 'code'] },
    });
    expect(
      openapi.paths['/api/v1/admin/student-accounts']?.post?.responses?.['201']?.content?.[
        'application/json'
      ]?.schema?.$ref,
    ).toBe('#/components/schemas/CreateStudentAccountResponse');
    expect(openapi.components.schemas.CreateStudentAccountResponse?.additionalProperties).toBe(
      false,
    );
    expect(
      openapi.paths['/api/v1/admin/catalog-options']?.get?.responses?.['200']?.content?.[
        'application/json'
      ]?.schema?.$ref,
    ).toBe('#/components/schemas/AdminCatalogOptionsResponse');
    expect(openapi.components.schemas.AdminCatalogOptionsResponse?.additionalProperties).toBe(
      false,
    );
    expect(
      openapi.paths['/api/v1/admin/accounts']?.get?.responses?.['200']?.content?.[
        'application/json'
      ]?.schema?.$ref,
    ).toBe('#/components/schemas/AdminAccountListResponse');
    expect(openapi.components.schemas.AdminAccountListResponse?.additionalProperties).toBe(false);
    expect(
      openapi.paths['/api/v1/admin/class-groups']?.get?.responses?.['200']?.content?.[
        'application/json'
      ]?.schema?.$ref,
    ).toBe('#/components/schemas/AdminClassGroupListResponse');
    expect(openapi.components.schemas.AdminClassGroupListResponse?.additionalProperties).toBe(
      false,
    );
    expect(
      openapi.paths['/api/v1/admin/class-groups/{classGroupId}']?.get?.responses?.['200']
        ?.content?.['application/json']?.schema?.$ref,
    ).toBe('#/components/schemas/AdminClassGroupDetail');
    expect(openapi.components.schemas.AdminClassGroupDetail?.additionalProperties).toBe(false);
    expect(
      openapi.paths['/api/v1/admin/class-groups/{classGroupId}']?.patch?.responses?.['200']
        ?.content?.['application/json']?.schema?.$ref,
    ).toBe('#/components/schemas/RenameAdminClassGroupResponse');
    expect(openapi.components.schemas.RenameAdminClassGroupResponse?.additionalProperties).toBe(
      false,
    );
  });

  it('mantém parâmetros e respostas acadêmicas alinhados aos contratos compartilhados', async () => {
    const openapi = await loadDocument();
    const academicPaths = [
      '/api/v1/students/me/subject-offerings/{offeringId}/academic-record',
      '/api/v1/academic/subject-offerings/{offeringId}/grades',
      '/api/v1/academic/subject-offerings/{offeringId}/attendance-batches',
    ];
    for (const path of academicPaths) {
      const operation = Object.values(openapi.paths[path] ?? {})[0];
      expect(operation?.parameters?.map((item) => item.$ref)).toContain(
        '#/components/parameters/OfferingId',
      );
    }
    expect(
      openapi.paths['/api/v1/students/me/subject-offerings/{offeringId}/academic-record']?.get
        ?.responses?.['200']?.content?.['application/json']?.schema?.$ref,
    ).toBe('#/components/schemas/AcademicRecordResponse');
    expect(openapi.components.schemas.AcademicRecordResponse?.additionalProperties).toBe(false);
    expect(openapi.components.schemas.SaveGradeRequest?.required).toContain('expectedVersion');
    expect(openapi.components.schemas.SaveInterdisciplinaryGradeRequest?.required).toContain(
      'expectedVersion',
    );
    expect(
      openapi.paths[
        '/api/v1/academic/class-groups/{classGroupId}/interdisciplinary-grades'
      ]?.put?.parameters?.map((item) => item.$ref),
    ).toContain('#/components/parameters/ClassGroupId');
    expect(openapi.components.schemas.AttendanceBatchRequest?.required).toContain(
      'expectedMeetingVersion',
    );
    const professorClassesSchema = openapi.components.schemas.ProfessorClassesResponse as {
      items?: {
        required?: string[];
        properties?: { subjects?: { items?: { required?: string[] } } };
      };
    };
    expect(professorClassesSchema.items?.required).toContain('interdisciplinaryGrades');
    expect(professorClassesSchema.items?.properties?.subjects?.items?.required).toEqual(
      expect.arrayContaining(['grades', 'attendanceMeetings']),
    );
    expect(openapi.components.schemas.SubjectSummary?.properties?.professors?.items).toMatchObject({
      additionalProperties: false,
      required: ['id', 'name'],
    });
    expect(
      openapi.components.schemas.SubjectSummary?.properties?.professors?.items?.properties,
    ).not.toHaveProperty('enrollmentId');
  });
});
