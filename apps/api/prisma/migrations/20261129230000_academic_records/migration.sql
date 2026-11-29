BEGIN;

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'COORDINATOR';
CREATE TYPE "GradeComponent" AS ENUM ('STAGE_1', 'STAGE_2', 'INTERDISCIPLINARY', 'STAGE_3');
CREATE TYPE "PublicationStatus" AS ENUM ('DRAFT', 'PUBLISHED');

CREATE TABLE "academic_terms" (
  "id" UUID PRIMARY KEY, "code" VARCHAR(20) NOT NULL UNIQUE, "year" INTEGER NOT NULL,
  "semester" INTEGER NOT NULL, "active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "academic_terms_semester_check" CHECK ("semester" IN (1,2)),
  CONSTRAINT "academic_terms_year_semester_key" UNIQUE ("year", "semester")
);
INSERT INTO "academic_terms" ("id","code","year","semester","updated_at")
VALUES (gen_random_uuid(),'2/2026',2026,2,CURRENT_TIMESTAMP);

ALTER TABLE "class_groups" ADD COLUMN "term_id" UUID;
ALTER TABLE "student_enrollments" ADD COLUMN "term_id" UUID;
UPDATE "class_groups" SET "term_id"=(SELECT "id" FROM "academic_terms" WHERE "code"='2/2026');
UPDATE "student_enrollments" SET "term_id"=(SELECT "id" FROM "academic_terms" WHERE "code"='2/2026');
ALTER TABLE "class_groups" ALTER COLUMN "term_id" SET NOT NULL;
ALTER TABLE "student_enrollments" ALTER COLUMN "term_id" SET NOT NULL;
ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "academic_terms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_term_id_fkey" FOREIGN KEY ("term_id") REFERENCES "academic_terms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
DROP INDEX "student_enrollments_student_id_course_id_period_id_key";
CREATE UNIQUE INDEX "student_enrollments_student_id_course_id_period_id_term_id_key" ON "student_enrollments"("student_id","course_id","period_id","term_id");

CREATE TABLE "course_coordinators" (
  "id" UUID PRIMARY KEY, "account_id" UUID NOT NULL UNIQUE,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "course_coordinators_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE TABLE "course_coordinator_assignments" (
  "id" UUID PRIMARY KEY, "coordinator_id" UUID NOT NULL, "course_id" UUID NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true, "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "course_coordinator_assignments_coordinator_id_fkey" FOREIGN KEY ("coordinator_id") REFERENCES "course_coordinators"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "course_coordinator_assignments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "course_coordinator_assignments_coordinator_id_course_id_key" UNIQUE ("coordinator_id","course_id")
);

CREATE TABLE "class_meetings" (
  "id" UUID PRIMARY KEY, "offering_id" UUID NOT NULL, "occurred_on" DATE NOT NULL,
  "slot" INTEGER NOT NULL, "units" INTEGER NOT NULL DEFAULT 4, "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "class_meetings_offering_id_fkey" FOREIGN KEY ("offering_id") REFERENCES "subject_offerings"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "class_meetings_units_check" CHECK ("units" IN (2,4)),
  CONSTRAINT "class_meetings_slot_check" CHECK ("slot" > 0),
  CONSTRAINT "class_meetings_version_check" CHECK ("version" > 0),
  CONSTRAINT "class_meetings_offering_id_occurred_on_slot_key" UNIQUE ("offering_id","occurred_on","slot")
);
CREATE TABLE "attendance_entries" (
  "id" UUID PRIMARY KEY, "meeting_id" UUID NOT NULL, "enrollment_id" UUID NOT NULL,
  "absence_units" INTEGER NOT NULL, "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "attendance_entries_meeting_id_fkey" FOREIGN KEY ("meeting_id") REFERENCES "class_meetings"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "attendance_entries_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "student_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "attendance_entries_absence_units_check" CHECK ("absence_units" >= 0),
  CONSTRAINT "attendance_entries_version_check" CHECK ("version" > 0),
  CONSTRAINT "attendance_entries_meeting_id_enrollment_id_key" UNIQUE ("meeting_id","enrollment_id")
);

CREATE TABLE "grades" (
  "id" UUID PRIMARY KEY, "offering_id" UUID, "class_group_id" UUID, "enrollment_id" UUID NOT NULL,
  "component" "GradeComponent" NOT NULL, "score" DECIMAL(5,2) NOT NULL,
  "status" "PublicationStatus" NOT NULL DEFAULT 'DRAFT', "exam_date" DATE,
  "published_at" TIMESTAMPTZ(6), "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "grades_offering_id_fkey" FOREIGN KEY ("offering_id") REFERENCES "subject_offerings"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "grades_class_group_id_fkey" FOREIGN KEY ("class_group_id") REFERENCES "class_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "grades_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "student_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "grades_scope_check" CHECK (("component"='INTERDISCIPLINARY' AND "class_group_id" IS NOT NULL AND "offering_id" IS NULL) OR ("component"<>'INTERDISCIPLINARY' AND "offering_id" IS NOT NULL AND "class_group_id" IS NULL)),
  CONSTRAINT "grades_score_check" CHECK ("score" >= 0 AND (("component"='STAGE_1' AND "score"<=25) OR ("component"='STAGE_2' AND "score"<=30) OR ("component"='STAGE_3' AND "score"<=35) OR ("component"='INTERDISCIPLINARY' AND "score"<=10))),
  CONSTRAINT "grades_publication_check" CHECK (("status"='DRAFT' AND "published_at" IS NULL) OR ("status"='PUBLISHED' AND "published_at" IS NOT NULL)),
  CONSTRAINT "grades_version_check" CHECK ("version" > 0)
);
CREATE UNIQUE INDEX "grades_offering_id_enrollment_id_component_key" ON "grades"("offering_id","enrollment_id","component");
CREATE UNIQUE INDEX "grades_class_group_id_enrollment_id_component_key" ON "grades"("class_group_id","enrollment_id","component");
CREATE INDEX "grades_enrollment_id_status_idx" ON "grades"("enrollment_id","status");

COMMIT;
