import { performance } from 'node:perf_hooks';

import { hashPassword } from '../src/security/password.js';

async function benchmark() {
  const samples: number[] = [];
  for (let index = 0; index < 5; index += 1) {
    const startedAt = performance.now();
    await hashPassword('senha-ficticia-exclusiva-do-benchmark');
    samples.push(performance.now() - startedAt);
  }
  samples.sort((left, right) => left - right);
  const median = samples[2] ?? 0;
  console.log(`Argon2id m=65536 KiB, t=3, p=4; mediana=${median.toFixed(1)} ms; amostras=5.`);
}

void benchmark();
