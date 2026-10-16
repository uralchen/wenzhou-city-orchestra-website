-- Hybrid course fields + enrollment source tracking
ALTER TABLE "Course" ADD COLUMN "code" TEXT;
ALTER TABLE "Course" ADD COLUMN "instrument" TEXT;
ALTER TABLE "Course" ADD COLUMN "teachFormat" TEXT;
ALTER TABLE "Course" ADD COLUMN "enrolMode" TEXT NOT NULL DEFAULT 'assigned';
ALTER TABLE "Course" ADD COLUMN "durationMinutes" INTEGER;
ALTER TABLE "Course" ADD COLUMN "weeklyFrequency" INTEGER;
ALTER TABLE "Course" ADD COLUMN "roomHint" TEXT;
ALTER TABLE "Course" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'active';

ALTER TABLE "Enrollment" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'manual';
ALTER TABLE "Enrollment" ADD COLUMN "term" TEXT;
