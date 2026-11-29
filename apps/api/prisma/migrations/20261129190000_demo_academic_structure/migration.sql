BEGIN;

CREATE TABLE "institutions" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "institutions_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "institutions_version_check" CHECK ("version" > 0)
);

ALTER TABLE "courses" ADD COLUMN "institution_id" UUID;

CREATE TABLE "class_groups" (
    "id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "period_id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "shift" VARCHAR(40) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "class_groups_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "class_groups_version_check" CHECK ("version" > 0)
);

ALTER TABLE "subject_offerings" ADD COLUMN "class_group_id" UUID;
ALTER TABLE "student_enrollments" ADD COLUMN "class_group_id" UUID;

CREATE TABLE "class_schedules" (
    "id" UUID NOT NULL,
    "offering_id" UUID NOT NULL,
    "weekday" INTEGER NOT NULL,
    "starts_at" TIME(0) NOT NULL,
    "ends_at" TIME(0) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "class_schedules_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "class_schedules_weekday_check" CHECK ("weekday" BETWEEN 1 AND 7),
    CONSTRAINT "class_schedules_interval_check" CHECK ("starts_at" < "ends_at")
);

DROP INDEX "subject_offerings_course_id_period_id_subject_id_key";

CREATE UNIQUE INDEX "institutions_code_key" ON "institutions"("code");
CREATE INDEX "courses_institution_id_active_idx" ON "courses"("institution_id", "active");
CREATE UNIQUE INDEX "class_groups_code_key" ON "class_groups"("code");
CREATE INDEX "class_groups_course_id_period_id_active_idx" ON "class_groups"("course_id", "period_id", "active");
CREATE UNIQUE INDEX "subject_offerings_class_group_id_subject_id_key" ON "subject_offerings"("class_group_id", "subject_id");
CREATE INDEX "subject_offerings_course_id_period_id_subject_id_active_idx" ON "subject_offerings"("course_id", "period_id", "subject_id", "active");
CREATE INDEX "student_enrollments_class_group_id_active_idx" ON "student_enrollments"("class_group_id", "active");
CREATE UNIQUE INDEX "class_schedules_offering_id_weekday_starts_at_key" ON "class_schedules"("offering_id", "weekday", "starts_at");
CREATE INDEX "class_schedules_weekday_starts_at_idx" ON "class_schedules"("weekday", "starts_at");

ALTER TABLE "courses" ADD CONSTRAINT "courses_institution_id_fkey" FOREIGN KEY ("institution_id") REFERENCES "institutions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "class_groups" ADD CONSTRAINT "class_groups_period_id_fkey" FOREIGN KEY ("period_id") REFERENCES "academic_periods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subject_offerings" ADD CONSTRAINT "subject_offerings_class_group_id_fkey" FOREIGN KEY ("class_group_id") REFERENCES "class_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_class_group_id_fkey" FOREIGN KEY ("class_group_id") REFERENCES "class_groups"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "class_schedules" ADD CONSTRAINT "class_schedules_offering_id_fkey" FOREIGN KEY ("offering_id") REFERENCES "subject_offerings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
