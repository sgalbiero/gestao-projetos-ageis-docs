import { createApp } from './app.js';
import { readConfig } from './config/config.js';
import { createPrismaClient } from './infrastructure/database/client.js';
import { PrismaSessionStore } from './infrastructure/session/prisma-session-store.js';
import { PrismaAccessService } from './modules/access/prisma-access-service.js';
import { PrismaFinanceService } from './modules/finance/prisma-finance-service.js';

const config = readConfig();
const database = createPrismaClient(config.databaseUrl);
const app = createApp({
  accessService: new PrismaAccessService(database, config.loginHmacKey),
  financeService: new PrismaFinanceService(database),
  sessionStore: new PrismaSessionStore(database),
  appOrigin: config.appOrigin,
  sessionSecret: config.sessionSecret,
});

const server = app.listen(config.apiPort, '127.0.0.1', () => {
  console.log(`API local iniciada na porta ${String(config.apiPort)}.`);
});

const shutdown = () => {
  server.close(() => {
    void database.$disconnect().finally(() => process.exit(0));
  });
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
