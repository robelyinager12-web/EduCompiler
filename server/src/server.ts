import { createServer } from "node:http";
import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { initializeNotificationSocket } from "./realtime/notificationSocket";

const MAX_DATABASE_ATTEMPTS = 5;
const httpServer = createServer(app);

initializeNotificationSocket(httpServer);

async function waitForDatabase(): Promise<void> {
  for (let attempt = 1; attempt <= MAX_DATABASE_ATTEMPTS; attempt += 1) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return;
    } catch (error) {
      const canRetry =
        error instanceof Error && error.message.includes("Can't reach database server");
      if (!canRetry || attempt === MAX_DATABASE_ATTEMPTS) throw error;

      const delayMs = Math.min(1000 * 2 ** (attempt - 1), 8000);
      console.warn(
        `Database is not reachable yet; retrying in ${delayMs}ms (${attempt}/${MAX_DATABASE_ATTEMPTS}).`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

async function startServer(): Promise<void> {
  await waitForDatabase();
  // Render provides PORT automatically; env.ts reads process.env.PORT.
  httpServer.listen(env.PORT, () => {
    console.log(`EduCompiler API running on port ${env.PORT} (${env.NODE_ENV})`);
  });
}

void startServer().catch((error: unknown) => {
  console.error("EduCompiler API failed to start.", error);
  process.exitCode = 1;
});
