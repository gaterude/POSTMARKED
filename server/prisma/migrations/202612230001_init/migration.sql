CREATE TYPE "PostcardStatus" AS ENUM ('DRAFT', 'SENT', 'REVOKED');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "displayName" VARCHAR(80) NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "emailVerifiedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Postcard" (
  "id" TEXT NOT NULL,
  "senderId" TEXT NOT NULL,
  "recipientEmail" VARCHAR(254) NOT NULL,
  "recipientName" VARCHAR(80),
  "senderDisplayName" VARCHAR(80) NOT NULL,
  "title" VARCHAR(100) NOT NULL,
  "message" VARCHAR(3000) NOT NULL,
  "theme" VARCHAR(30) NOT NULL DEFAULT 'paper',
  "status" "PostcardStatus" NOT NULL DEFAULT 'DRAFT',
  "sentAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Postcard_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DeliveryToken" (
  "id" TEXT NOT NULL,
  "postcardId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "revokedAt" TIMESTAMP(3),
  "openedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DeliveryToken_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "MailboxSave" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "postcardId" TEXT NOT NULL,
  "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MailboxSave_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VerificationToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "tokenHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "VerificationToken_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "Postcard_senderId_createdAt_idx" ON "Postcard"("senderId", "createdAt");
CREATE INDEX "Postcard_recipientEmail_sentAt_idx" ON "Postcard"("recipientEmail", "sentAt");
CREATE UNIQUE INDEX "DeliveryToken_tokenHash_key" ON "DeliveryToken"("tokenHash");
CREATE INDEX "DeliveryToken_postcardId_idx" ON "DeliveryToken"("postcardId");
CREATE INDEX "DeliveryToken_expiresAt_idx" ON "DeliveryToken"("expiresAt");
CREATE UNIQUE INDEX "MailboxSave_userId_postcardId_key" ON "MailboxSave"("userId", "postcardId");
CREATE INDEX "MailboxSave_userId_savedAt_idx" ON "MailboxSave"("userId", "savedAt");
CREATE UNIQUE INDEX "VerificationToken_tokenHash_key" ON "VerificationToken"("tokenHash");
CREATE INDEX "VerificationToken_userId_idx" ON "VerificationToken"("userId");
CREATE INDEX "VerificationToken_expiresAt_idx" ON "VerificationToken"("expiresAt");

ALTER TABLE "Postcard" ADD CONSTRAINT "Postcard_senderId_fkey"
  FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DeliveryToken" ADD CONSTRAINT "DeliveryToken_postcardId_fkey"
  FOREIGN KEY ("postcardId") REFERENCES "Postcard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MailboxSave" ADD CONSTRAINT "MailboxSave_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MailboxSave" ADD CONSTRAINT "MailboxSave_postcardId_fkey"
  FOREIGN KEY ("postcardId") REFERENCES "Postcard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VerificationToken" ADD CONSTRAINT "VerificationToken_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
