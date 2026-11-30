import { createServer } from "node:http";
import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { initializeNotificationSocket } from "./realtime/notificationSocket";
import { retryDatabaseOperation } from "./utils/databaseRetry";

const httpServer = createServer(app);

initializeNotificationSocket(httpServer);

async function startServer(): Promise<void> {
  await retryDatabaseOperation(() => prisma.$queryRaw`SELECT 1`);
  // Render provides PORT automatically; env.ts reads process.env.PORT.
  httpServer.listen(env.PORT, () => {
    console.log(`EduCompiler API running on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

void startServer().catch((error: unknown) => {
  console.error("EduCompiler API failed to start.", error);
  process.exitCode = 1;
});
