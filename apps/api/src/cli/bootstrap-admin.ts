import { createInterface } from 'node:readline/promises';

import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { hashPassword } from '../security/password.js';
import { promptSecret } from './prompt-secret.js';

async function bootstrap() {
  const databaseUrl = z.string().min(1).parse(process.env.DATABASE_URL);
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  const input = createInterface({ input: process.stdin, output: process.stdout });
  try {
    if (await database.account.count({ where: { roles: { has: Role.ADMIN } } })) {
      throw new Error('Bootstrap recusado: já existe uma conta administrativa.');
    }
    const name = z
      .string()
      .trim()
      .min(2)
      .max(120)
      .parse(await input.question('Nome: '));
    const login = z
      .string()
      .trim()
      .min(3)
      .max(254)
      .parse(await input.question('Login fictício: '));
    input.close();
    const password = z
      .string()
      .min(12)
      .max(256)
      .parse(await promptSecret('Senha temporária: '));
    const passwordHash = await hashPassword(password);
    const correlationId = crypto.randomUUID();
    await database.$transaction(
      async (transaction) => {
        if (await transaction.account.count({ where: { roles: { has: Role.ADMIN } } })) {
          throw new Error('Bootstrap recusado: já existe uma conta administrativa.');
        }
        const account = await transaction.account.create({
          data: {
            name,
            login,
            loginNormalized: login.toLocaleLowerCase('pt-BR'),
            role: Role.ADMIN,
            roles: [Role.ADMIN],
            passwordHash,
            mustChangePassword: true,
          },
        });
        await transaction.auditEvent.create({
          data: {
            actorAccountId: account.id,
            action: 'admin.bootstrap',
            resourceType: 'account',
            resourceId: account.id,
            result: 'success',
            correlationId,
          },
        });
      },
      { isolationLevel: 'Serializable' },
    );
    console.log('Administrador inicial criado; troca de senha obrigatória no primeiro acesso.');
  } finally {
    input.close();
    await database.$disconnect();
  }
}

void bootstrap().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Bootstrap falhou.');
  process.exitCode = 1;
});
