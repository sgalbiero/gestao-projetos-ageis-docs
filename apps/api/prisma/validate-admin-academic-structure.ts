import assert from 'node:assert/strict';

import type { Identity } from '@gestao/shared';

import { readConfig } from '../src/config/config.js';
import { AccountStatus, Role } from '../src/generated/prisma/enums.js';
import { createPrismaClient } from '../src/infrastructure/database/client.js';
import { PrismaAccessService } from '../src/modules/access/prisma-access-service.js';

const database = createPrismaClient(readConfig().databaseUrl);

async function counts() {
  const [classGroups, enrollments, offerings] = await Promise.all([
    database.classGroup.count(),
    database.studentEnrollment.count(),
    database.subjectOffering.count(),
  ]);
  return { classGroups, enrollments, offerings };
}

async function main() {
  const before = await counts();
  const account = await database.account.findFirstOrThrow({
    where: { role: Role.ADMIN, status: AccountStatus.ACTIVE },
  });
  const admin: Identity = {
    id: account.id,
    name: account.name,
    role: 'ADMIN',
    roles: ['ADMIN'],
    mustChangePassword: false,
  };
  const service = new PrismaAccessService(database, 'harness-read-only-key');

  const firstPage = await service.listAdminClassGroups(admin, { page: 1, pageSize: 1 });
  if (firstPage.status !== 'ok') throw new Error('Consulta administrativa deveria passar.');
  assert.equal(firstPage.value.total, before.classGroups);
  assert.ok(firstPage.value.items.length <= 1);

  let searchVerified = firstPage.value.total === 0;
  let detailVerified = firstPage.value.total === 0;
  const first = firstPage.value.items[0];
  if (first) {
    const search = first.code.slice(0, Math.max(2, Math.min(first.code.length, 4)));
    const result = await service.listAdminClassGroups(admin, {
      query: search,
      page: 1,
      pageSize: 20,
    });
    if (result.status !== 'ok') throw new Error('Busca administrativa deveria passar.');
    assert.ok(result.value.items.some((item) => item.id === first.id));
    searchVerified = true;

    const detail = await service.getAdminClassGroup(admin, first.id);
    if (detail.status !== 'ok') throw new Error('Detalhe administrativo deveria passar.');
    assert.equal(detail.value.id, first.id);
    assert.equal(detail.value.enrollmentCount, first.enrollmentCount);
    assert.equal(detail.value.offeringCount, first.offeringCount);
    assert.equal(detail.value.offerings.length, first.offeringCount);
    detailVerified = true;
  }

  const denied = await service.listAdminClassGroups(
    { ...admin, role: 'STUDENT' },
    { page: 1, pageSize: 20 },
  );
  assert.equal(denied.status, 'forbidden');
  if (first) {
    const deniedDetail = await service.getAdminClassGroup({ ...admin, role: 'STUDENT' }, first.id);
    assert.equal(deniedDetail.status, 'forbidden');
  }

  const after = await counts();
  assert.deepEqual(after, before);
  process.stdout.write(
    `${JSON.stringify({
      ok: true,
      total: firstPage.value.total,
      searchVerified,
      detailVerified,
      authorizationVerified: true,
      readOnlyVerified: true,
      countsUnchanged: before,
    })}\n`,
  );
}

main()
  .catch((error: unknown) => {
    process.stderr.write(
      `${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`,
    );
    process.exitCode = 1;
  })
  .finally(async () => database.$disconnect());
