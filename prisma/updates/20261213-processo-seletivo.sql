-- Atualização aditiva. Pode ser executada novamente no mesmo banco.
DO $release$
BEGIN
  IF to_regtype('"ApplicationStatus"') IS NULL THEN
    CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'DECLINED');
  END IF;

  CREATE TABLE IF NOT EXISTS "vacancies" (
      "id" SERIAL NOT NULL,
      "title" VARCHAR(100) NOT NULL,
      "area" VARCHAR(80) NOT NULL DEFAULT '',
      "description" TEXT NOT NULL,
      "groupUrl" VARCHAR(500) NOT NULL DEFAULT '',
      "open" BOOLEAN NOT NULL DEFAULT false,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL,

      CONSTRAINT "vacancies_pkey" PRIMARY KEY ("id")
  );

  CREATE TABLE IF NOT EXISTS "recruitment_applications" (
      "id" SERIAL NOT NULL,
      "vacancyId" INTEGER NOT NULL,
      "name" VARCHAR(100) NOT NULL,
      "email" VARCHAR(254) NOT NULL,
      "phone" VARCHAR(11) NOT NULL,
      "course" VARCHAR(120) NOT NULL,
      "motivation" VARCHAR(1000) NOT NULL DEFAULT '',
      "consentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
      "reviewedAt" TIMESTAMP(3),
      "reviewerId" TEXT,

      CONSTRAINT "recruitment_applications_pkey" PRIMARY KEY ("id")
  );

  CREATE INDEX IF NOT EXISTS "recruitment_applications_status_consentAt_idx" ON "recruitment_applications"("status", "consentAt");

  CREATE UNIQUE INDEX IF NOT EXISTS "recruitment_applications_vacancyId_email_key" ON "recruitment_applications"("vacancyId", "email");

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'recruitment_applications'::regclass
                 AND conname = 'recruitment_applications_vacancyId_fkey') THEN
    ALTER TABLE "recruitment_applications" ADD CONSTRAINT "recruitment_applications_vacancyId_fkey" FOREIGN KEY ("vacancyId") REFERENCES "vacancies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'recruitment_applications'::regclass
                 AND conname = 'recruitment_applications_reviewerId_fkey') THEN
    ALTER TABLE "recruitment_applications" ADD CONSTRAINT "recruitment_applications_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END
$release$;
