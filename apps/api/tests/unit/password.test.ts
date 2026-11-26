import { describe, expect, it } from 'vitest';

import { hashPassword, verifyPassword } from '../../src/security/password.js';

describe('Argon2id', () => {
  it('usa o perfil aprovado e compara sem expor o valor derivado', async () => {
    const encoded = await hashPassword('senha-ficticia-com-12-caracteres');

    expect(encoded).toMatch(/^argon2id\$v=19\$m=65536,t=3,p=4\$/);
    await expect(verifyPassword('senha-ficticia-com-12-caracteres', encoded)).resolves.toBe(true);
    await expect(verifyPassword('senha-incorreta', encoded)).resolves.toBe(false);
  });
});
