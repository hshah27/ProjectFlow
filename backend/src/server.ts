import { app } from './app.js';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { attachAllocationSocket, closeAllocationSocket } from './realtime/allocationSocket.js';
import { attachTaskSocket, closeTaskSocket } from './realtime/taskSocket.js';

const server = app.listen(config.port, () => {
  console.log(`ProjectFlow API running at http://localhost:${config.port}`);
});
attachAllocationSocket(server);
attachTaskSocket(server);

server.on('error', (error) => {
  console.error('[SERVER ERROR] Unable to start or continue serving requests.', error);
});

process.on('uncaughtException', (error) => {
  console.error('[PROCESS ERROR] Uncaught exception.', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('[PROCESS ERROR] Unhandled promise rejection.', reason);
});

const shutdown = async () => {
  closeAllocationSocket();
  closeTaskSocket();
  await prisma.$disconnect();
  server.close();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
