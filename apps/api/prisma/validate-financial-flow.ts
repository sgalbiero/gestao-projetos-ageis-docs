import assert from 'node:assert/strict';

import type { Identity } from '@gestao/shared';

import { readConfig } from '../src/config/config.js';
import { AccountStatus, Role } from '../src/generated/prisma/enums.js';
import { createPrismaClient, type DatabaseClient } from '../src/infrastructure/database/client.js';
import { PrismaFinanceService } from '../src/modules/finance/prisma-finance-service.js';

const ROLLBACK = 'EXPECTED_FINANCIAL_HARNESS_ROLLBACK';
const database = createPrismaClient(readConfig().databaseUrl);

async function counts() {
  const benefits = await database.scholarshipBenefit.count();
  const charges = await database.tuitionCharge.count();
  const confirmations = await database.paymentConfirmation.count();
  const audits = await database.auditEvent.count({
    where: { resourceType: { in: ['SCHOLARSHIP_BENEFIT', 'TUITION_CHARGE'] } },
  });
  return { benefits, charges, confirmations, audits };
}

async function main() {
  const before = await counts();
  try {
    await database.$transaction(async (transaction) => {
      const adminAccount = await transaction.account.findFirstOrThrow({
        where: { role: Role.ADMIN, status: AccountStatus.ACTIVE },
      });
      const enrollment = await transaction.studentEnrollment.findFirstOrThrow({
        where: {
          active: true,
          student: { account: { status: AccountStatus.ACTIVE } },
          course: { active: true },
        },
        include: { student: { include: { account: true } } },
      });
      const financeLogin = `finance-harness-${crypto.randomUUID()}@example.test`;
      const financeAccount = await transaction.account.create({
        data: {
          name: 'Financeiro Harness Fictício',
          login: financeLogin,
          loginNormalized: financeLogin,
          role: Role.FINANCE,
          roles: [Role.FINANCE],
          passwordHash: 'harness-does-not-authenticate',
          status: AccountStatus.ACTIVE,
          mustChangePassword: false,
        },
      });
      const admin: Identity = {
        id: adminAccount.id,
        name: adminAccount.name,
        role: 'ADMIN',
        roles: ['ADMIN'],
        mustChangePassword: false,
      };
      const finance: Identity = {
        id: financeAccount.id,
        name: financeAccount.name,
        role: 'FINANCE',
        roles: ['FINANCE'],
        mustChangePassword: false,
      };
      const student: Identity = {
        id: enrollment.student.account.id,
        name: enrollment.student.account.name,
        role: 'STUDENT',
        roles: ['STUDENT'],
        mustChangePassword: false,
      };
      const service = new PrismaFinanceService(transaction as unknown as DatabaseClient);

      const benefit = await service.grantScholarship(
        admin,
        crypto.randomUUID(),
        {
          scope: 'COURSE',
          enrollmentId: enrollment.id,
          percentage: 50,
          startsOn: '2098-01',
          endsOn: '2098-02',
        },
        crypto.randomUUID(),
      );
      assert.equal(benefit.status, 'ok');
      const chargeKey = crypto.randomUUID();
      const charge = await service.createCharge(
        finance,
        chargeKey,
        {
          enrollmentId: enrollment.id,
          referenceMonth: '2098-01',
          dueOn: '2098-01-10',
          originalAmount: '1000.00',
        },
        crypto.randomUUID(),
      );
      if (charge.status !== 'ok') throw new Error('Cobrança deveria ser criada.');
      assert.equal(charge.status, 'ok');
      assert.equal(charge.value.scholarshipPercentage, 50);
      assert.equal(charge.value.finalAmount, '500.00');

      const repeatedCharge = await service.createCharge(
        finance,
        chargeKey,
        {
          enrollmentId: enrollment.id,
          referenceMonth: '2098-01',
          dueOn: '2098-01-10',
          originalAmount: '1000.00',
        },
        crypto.randomUUID(),
      );
      assert.deepEqual(repeatedCharge, charge);

      const paymentKey = crypto.randomUUID();
      const paid = await service.confirmPayment(
        finance,
        charge.value.id,
        paymentKey,
        { expectedVersion: charge.value.version },
        crypto.randomUUID(),
      );
      if (paid.status !== 'ok') throw new Error('Pagamento deveria ser confirmado.');
      assert.equal(paid.status, 'ok');
      assert.equal(paid.value.status, 'PAID');
      const repeatedPayment = await service.confirmPayment(
        finance,
        charge.value.id,
        paymentKey,
        { expectedVersion: charge.value.version },
        crypto.randomUUID(),
      );
      assert.deepEqual(repeatedPayment, paid);
      assert.equal(
        (
          await service.confirmPayment(
            finance,
            charge.value.id,
            crypto.randomUUID(),
            { expectedVersion: charge.value.version },
            crypto.randomUUID(),
          )
        ).status,
        'conflict',
      );
      assert.equal(
        (
          await service.confirmPayment(
            admin,
            charge.value.id,
            crypto.randomUUID(),
            { expectedVersion: paid.value.version },
            crypto.randomUUID(),
          )
        ).status,
        'forbidden',
      );

      const secondCharge = await service.createCharge(
        finance,
        crypto.randomUUID(),
        {
          enrollmentId: enrollment.id,
          referenceMonth: '2098-02',
          dueOn: '2098-02-10',
          originalAmount: '1000.00',
        },
        crypto.randomUUID(),
      );
      if (secondCharge.status !== 'ok') throw new Error('Segunda cobrança deveria ser criada.');
      assert.equal(secondCharge.status, 'ok');
      const exemption = await service.grantScholarship(
        admin,
        crypto.randomUUID(),
        {
          scope: 'CHARGE',
          chargeId: secondCharge.value.id,
          percentage: 100,
          expectedVersion: secondCharge.value.version,
        },
        crypto.randomUUID(),
      );
      assert.equal(exemption.status, 'ok');
      const ownCharges = await service.getStudentCharges(student.id);
      if (ownCharges.status !== 'ok')
        throw new Error('Aluno deveria consultar cobranças próprias.');
      assert.equal(ownCharges.status, 'ok');
      assert.equal(ownCharges.value.length, 2);
      assert.equal(
        ownCharges.value.find((item) => item.id === secondCharge.value.id)?.status,
        'SCHOLARSHIP_EXEMPT',
      );
      assert.equal((await service.getStudentCharges(finance.id)).status, 'not-found');

      assert.equal(
        await transaction.tuitionCharge.count({
          where: {
            enrollmentId: enrollment.id,
            referenceMonth: { gte: new Date('2098-01-01T00:00:00.000Z') },
          },
        }),
        2,
      );
      assert.equal(
        await transaction.paymentConfirmation.count({ where: { chargeId: charge.value.id } }),
        1,
      );
      assert.equal(
        await transaction.auditEvent.count({
          where: { resourceId: charge.value.id, action: 'PAYMENT_CONFIRMED' },
        }),
        1,
      );
      throw new Error(ROLLBACK);
    });
  } catch (error) {
    if (!(error instanceof Error) || error.message !== ROLLBACK) throw error;
  }
  const after = await counts();
  assert.deepEqual(after, before);
  console.log(JSON.stringify({ financialFlow: 'PASS', rollbackVerified: true }));
}

void main().finally(() => database.$disconnect());
