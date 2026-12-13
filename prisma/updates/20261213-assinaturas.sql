-- Atualização aditiva. Pode ser executada novamente no mesmo banco.
DO $release$
BEGIN
  CREATE TABLE IF NOT EXISTS "signature_collections" (
      "id" TEXT NOT NULL,
      "code" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT NOT NULL,
      "fileUrl" TEXT NOT NULL,
      "digest" TEXT NOT NULL,
      "deadline" TEXT NOT NULL DEFAULT '',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "closedAt" TIMESTAMP(3),

      CONSTRAINT "signature_collections_pkey" PRIMARY KEY ("id")
  );

  CREATE TABLE IF NOT EXISTS "signature_recipients" (
      "collectionId" TEXT NOT NULL,
      "memberId" INTEGER NOT NULL,

      CONSTRAINT "signature_recipients_pkey" PRIMARY KEY ("collectionId","memberId")
  );

  CREATE TABLE IF NOT EXISTS "signature_submissions" (
      "id" TEXT NOT NULL,
      "collectionId" TEXT NOT NULL,
      "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "size" TEXT NOT NULL,
      "digest" TEXT NOT NULL,
      "fileUrl" TEXT,
      "status" TEXT NOT NULL DEFAULT 'waiting',
      "reviewer" TEXT NOT NULL DEFAULT '',
      "reviewedAt" TIMESTAMP(3),
      "reason" TEXT NOT NULL DEFAULT '',
      "memberId" INTEGER,
      "documentId" INTEGER,

      CONSTRAINT "signature_submissions_pkey" PRIMARY KEY ("id")
  );

  CREATE UNIQUE INDEX IF NOT EXISTS "signature_collections_code_key" ON "signature_collections"("code");

  CREATE INDEX IF NOT EXISTS "signature_collections_digest_idx" ON "signature_collections"("digest");

  CREATE UNIQUE INDEX IF NOT EXISTS "signature_submissions_documentId_key" ON "signature_submissions"("documentId");

  CREATE INDEX IF NOT EXISTS "signature_submissions_collectionId_receivedAt_idx" ON "signature_submissions"("collectionId", "receivedAt");

  CREATE UNIQUE INDEX IF NOT EXISTS "signature_submissions_collectionId_digest_key" ON "signature_submissions"("collectionId", "digest");

  CREATE UNIQUE INDEX IF NOT EXISTS "signature_submissions_collectionId_memberId_key" ON "signature_submissions"("collectionId", "memberId");

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signature_recipients'::regclass
                 AND conname = 'signature_recipients_collectionId_fkey') THEN
    ALTER TABLE "signature_recipients" ADD CONSTRAINT "signature_recipients_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "signature_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signature_recipients'::regclass
                 AND conname = 'signature_recipients_memberId_fkey') THEN
    ALTER TABLE "signature_recipients" ADD CONSTRAINT "signature_recipients_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "members"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signature_submissions'::regclass
                 AND conname = 'signature_submissions_collectionId_fkey') THEN
    ALTER TABLE "signature_submissions" ADD CONSTRAINT "signature_submissions_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "signature_collections"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signature_submissions'::regclass
                 AND conname = 'signature_submissions_documentId_fkey') THEN
    ALTER TABLE "signature_submissions" ADD CONSTRAINT "signature_submissions_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "member_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;

  ALTER TABLE "signature_collections" ADD COLUMN IF NOT EXISTS "sourceId" INTEGER;
  CREATE INDEX IF NOT EXISTS "signature_collections_sourceId_idx" ON "signature_collections" ("sourceId");
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'signature_collections'::regclass
                 AND conname = 'signature_collections_sourceId_fkey') THEN
    ALTER TABLE "signature_collections" ADD CONSTRAINT "signature_collections_sourceId_fkey"
      FOREIGN KEY ("sourceId") REFERENCES "repository_docs" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END
$release$;
