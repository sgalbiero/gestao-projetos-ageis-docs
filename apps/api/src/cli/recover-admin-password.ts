import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../generated/prisma/client.js';
import { recoverAdminPassword } from '../modules/access/admin-password-recovery.js';
import { hashPassword } from '../security/password.js';
import { promptSecret } from './prompt-secret.js';

async function promptNewPassword() {
  const passwordSchema = z.string().min(12).max(256);
  for (;;) {
    const password = await promptSecret('Nova senha temporária (mínimo 12 caracteres): ');
    if (!passwordSchema.safeParse(password).success) {
      console.error('A senha deve ter entre 12 e 256 caracteres. Tente novamente.');
      continue;
    }
    const confirmation = await promptSecret('Confirme a nova senha: ');
    if (password !== confirmation) {
      console.error('As senhas informadas não coincidem. Tente novamente.');
      continue;
    }
    return password;
  }
}

async function recover() {
  const databaseUrl = z.string().min(1).parse(process.env.DATABASE_URL);
  const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
  const input = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const login = z
      .string()
      .trim()
      .min(3)
      .max(254)
      .parse(await input.question('Login administrativo: '));
    input.close();
    const password = await promptNewPassword();

    const result = await recoverAdminPassword(database, {
      loginNormalized: login.toLocaleLowerCase('pt-BR'),
      passwordHash: await hashPassword(password),
      correlationId: randomUUID(),
    });
    if (result === 'not-found') throw new Error('Conta administrativa ativa não encontrada.');
    if (result === 'conflict')
      throw new Error('A conta mudou durante a recuperação; tente novamente.');
    console.log('Senha administrativa redefinida; troca obrigatória no próximo acesso.');
  } finally {
    input.close();
    await database.$disconnect();
  }
}

void recover().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Recuperação administrativa falhou.');
  process.exitCode = 1;
});
