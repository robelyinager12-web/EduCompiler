ALTER TYPE "NotificationCategory" ADD VALUE IF NOT EXISTS 'LESSON';
ALTER TYPE "NotificationCategory" ADD VALUE IF NOT EXISTS 'EXERCISE';
ALTER TYPE "NotificationCategory" ADD VALUE IF NOT EXISTS 'SUBMISSION';
ALTER TYPE "NotificationCategory" ADD VALUE IF NOT EXISTS 'USER';
ALTER TYPE "NotificationCategory" ADD VALUE IF NOT EXISTS 'SECURITY';

ALTER TABLE "Notification"
  ADD COLUMN "actorId" TEXT,
  ADD COLUMN "entityType" TEXT,
  ADD COLUMN "entityId" TEXT,
  ADD COLUMN "idempotencyKey" TEXT;

DROP INDEX IF EXISTS "Notification_userId_readAt_createdAt_idx";
CREATE INDEX "Notification_userId_readAt_createdAt_id_idx"
  ON "Notification"("userId", "readAt", "createdAt", "id");
CREATE UNIQUE INDEX "Notification_userId_idempotencyKey_key"
  ON "Notification"("userId", "idempotencyKey");

ALTER TABLE "Notification"
  ADD CONSTRAINT "Notification_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
