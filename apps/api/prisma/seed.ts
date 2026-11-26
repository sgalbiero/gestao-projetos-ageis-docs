import { PrismaPg } from '@prisma/adapter-pg';
import { z } from 'zod';

import { PrismaClient } from '../src/generated/prisma/client.js';

const databaseUrl = z.string().min(1).parse(process.env.DATABASE_URL);
const database = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

async function seed() {
  const course = await database.course.upsert({
    where: { code: 'CURSO-PILOTO' },
    create: { code: 'CURSO-PILOTO', name: 'Curso Fictício do Piloto' },
    update: { name: 'Curso Fictício do Piloto', active: true },
  });
  const period = await database.academicPeriod.upsert({
    where: { code: 'PERIODO-PILOTO' },
    create: { code: 'PERIODO-PILOTO', name: 'Período Fictício do Piloto' },
    update: { name: 'Período Fictício do Piloto', active: true },
  });
  const subject = await database.subject.upsert({
    where: { code: 'DISC-PILOTO' },
    create: { code: 'DISC-PILOTO', name: 'Disciplina Fictícia do Piloto' },
    update: { name: 'Disciplina Fictícia do Piloto', active: true },
  });
  await database.subjectOffering.upsert({
    where: {
      courseId_periodId_subjectId: {
        courseId: course.id,
        periodId: period.id,
        subjectId: subject.id,
      },
    },
    create: { courseId: course.id, periodId: period.id, subjectId: subject.id },
    update: { active: true },
  });
  console.log('Seed fictício aplicado com sucesso.');
}

void seed().finally(() => database.$disconnect());
