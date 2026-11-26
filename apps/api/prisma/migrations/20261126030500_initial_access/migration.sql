BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'STUDENT', 'PROFESSOR', 'FINANCE');
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'DISABLED');

-- CreateTable
CREATE TABLE "accounts" (
    "id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "login" VARCHAR(254) NOT NULL,
    "login_normalized" VARCHAR(254) NOT NULL,
    "role" "Role" NOT NULL,
    "password_hash" TEXT NOT NULL,
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "must_change_password" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "disabled_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "accounts_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "accounts_version_check" CHECK ("version" > 0),
    CONSTRAINT "accounts_disabled_state_check" CHECK (
        ("status" = 'ACTIVE' AND "disabled_at" IS NULL) OR
        ("status" = 'DISABLED' AND "disabled_at" IS NOT NULL)
    )
);

CREATE TABLE "students" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "professors" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "professors_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "courses" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "courses_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "courses_version_check" CHECK ("version" > 0)
);

CREATE TABLE "academic_periods" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "academic_periods_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "academic_periods_version_check" CHECK ("version" > 0)
);

CREATE TABLE "subjects" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "subjects_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "subjects_version_check" CHECK ("version" > 0)
);

CREATE TABLE "subject_offerings" (
    "id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "period_id" UUID NOT NULL,
    "subject_id" UUID NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "subject_offerings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "subject_offerings_version_check" CHECK ("version" > 0)
);

CREATE TABLE "student_enrollments" (
    "id" UUID NOT NULL,
    "student_id" UUID NOT NULL,
    "course_id" UUID NOT NULL,
    "period_id" UUID NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "student_enrollments_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "student_enrollments_version_check" CHECK ("version" > 0)
);

CREATE TABLE "professor_assignments" (
    "id" UUID NOT NULL,
    "professor_id" UUID NOT NULL,
    "offering_id" UUID NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "professor_assignments_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "professor_assignments_version_check" CHECK ("version" > 0)
);

CREATE TABLE "sessions" (
    "sid" VARCHAR(255) NOT NULL,
    "account_id" UUID,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_activity_at" TIMESTAMPTZ(6) NOT NULL,
    "idle_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "absolute_expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    CONSTRAINT "sessions_pkey" PRIMARY KEY ("sid"),
    CONSTRAINT "sessions_expiry_check" CHECK (
        "last_activity_at" >= "created_at" AND
        "idle_expires_at" > "last_activity_at" AND
        "absolute_expires_at" > "created_at"
    ),
    CONSTRAINT "sessions_revoked_at_check" CHECK (
        "revoked_at" IS NULL OR "revoked_at" >= "created_at"
    )
);

CREATE TABLE "password_reset_tokens" (
    "id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "token_hash" VARCHAR(128) NOT NULL,
    "created_by_account_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "used_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "password_reset_tokens_expiry_check" CHECK ("expires_at" > "created_at"),
    CONSTRAINT "password_reset_tokens_used_at_check" CHECK (
        "used_at" IS NULL OR "used_at" >= "created_at"
    )
);

CREATE TABLE "login_throttles" (
    "id" UUID NOT NULL,
    "key_hash" VARCHAR(128) NOT NULL,
    "window_started_at" TIMESTAMPTZ(6) NOT NULL,
    "failure_count" INTEGER NOT NULL DEFAULT 0,
    "blocked_until" TIMESTAMPTZ(6),
    "last_failure_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "login_throttles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "login_throttles_failure_count_check" CHECK ("failure_count" >= 0),
    CONSTRAINT "login_throttles_blocked_until_check" CHECK (
        "blocked_until" IS NULL OR "blocked_until" >= "window_started_at"
    )
);

CREATE TABLE "idempotency_records" (
    "id" UUID NOT NULL,
    "actor_account_id" UUID NOT NULL,
    "scope" VARCHAR(120) NOT NULL,
    "key" UUID NOT NULL,
    "request_hash" VARCHAR(128) NOT NULL,
    "response_status" INTEGER,
    "response_body" JSONB,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "idempotency_records_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "idempotency_records_status_check" CHECK (
        "response_status" IS NULL OR "response_status" BETWEEN 100 AND 599
    ),
    CONSTRAINT "idempotency_records_expiry_check" CHECK ("expires_at" > "created_at")
);

CREATE TABLE "audit_events" (
    "id" UUID NOT NULL,
    "actor_account_id" UUID,
    "action" VARCHAR(120) NOT NULL,
    "resource_type" VARCHAR(80) NOT NULL,
    "resource_id" VARCHAR(120),
    "result" VARCHAR(40) NOT NULL,
    "correlation_id" UUID NOT NULL,
    "metadata" JSONB,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "accounts_login_normalized_key" ON "accounts"("login_normalized");
CREATE UNIQUE INDEX "students_account_id_key" ON "students"("account_id");
CREATE UNIQUE INDEX "professors_account_id_key" ON "professors"("account_id");
CREATE UNIQUE INDEX "courses_code_key" ON "courses"("code");
CREATE UNIQUE INDEX "academic_periods_code_key" ON "academic_periods"("code");
CREATE UNIQUE INDEX "subjects_code_key" ON "subjects"("code");
CREATE INDEX "subject_offerings_period_id_active_idx" ON "subject_offerings"("period_id", "active");
CREATE UNIQUE INDEX "subject_offerings_course_id_period_id_subject_id_key" ON "subject_offerings"("course_id", "period_id", "subject_id");
CREATE INDEX "student_enrollments_course_id_period_id_active_idx" ON "student_enrollments"("course_id", "period_id", "active");
CREATE UNIQUE INDEX "student_enrollments_student_id_course_id_period_id_key" ON "student_enrollments"("student_id", "course_id", "period_id");
CREATE INDEX "professor_assignments_offering_id_active_idx" ON "professor_assignments"("offering_id", "active");
CREATE UNIQUE INDEX "professor_assignments_professor_id_offering_id_key" ON "professor_assignments"("professor_id", "offering_id");
CREATE INDEX "sessions_account_id_idx" ON "sessions"("account_id");
CREATE INDEX "sessions_idle_expires_at_idx" ON "sessions"("idle_expires_at");
CREATE INDEX "sessions_absolute_expires_at_idx" ON "sessions"("absolute_expires_at");
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");
CREATE INDEX "password_reset_tokens_account_id_expires_at_idx" ON "password_reset_tokens"("account_id", "expires_at");
CREATE UNIQUE INDEX "login_throttles_key_hash_key" ON "login_throttles"("key_hash");
CREATE INDEX "login_throttles_blocked_until_idx" ON "login_throttles"("blocked_until");
CREATE INDEX "idempotency_records_expires_at_idx" ON "idempotency_records"("expires_at");
CREATE UNIQUE INDEX "idempotency_records_actor_account_id_scope_key_key" ON "idempotency_records"("actor_account_id", "scope", "key");
CREATE INDEX "audit_events_actor_account_id_occurred_at_idx" ON "audit_events"("actor_account_id", "occurred_at");
CREATE INDEX "audit_events_resource_type_resource_id_idx" ON "audit_events"("resource_type", "resource_id");
CREATE INDEX "audit_events_correlation_id_idx" ON "audit_events"("correlation_id");

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "professors" ADD CONSTRAINT "professors_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subject_offerings" ADD CONSTRAINT "subject_offerings_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subject_offerings" ADD CONSTRAINT "subject_offerings_period_id_fkey" FOREIGN KEY ("period_id") REFERENCES "academic_periods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "subject_offerings" ADD CONSTRAINT "subject_offerings_subject_id_fkey" FOREIGN KEY ("subject_id") REFERENCES "subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "student_enrollments" ADD CONSTRAINT "student_enrollments_period_id_fkey" FOREIGN KEY ("period_id") REFERENCES "academic_periods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "professor_assignments" ADD CONSTRAINT "professor_assignments_professor_id_fkey" FOREIGN KEY ("professor_id") REFERENCES "professors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "professor_assignments" ADD CONSTRAINT "professor_assignments_offering_id_fkey" FOREIGN KEY ("offering_id") REFERENCES "subject_offerings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_created_by_account_id_fkey" FOREIGN KEY ("created_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "idempotency_records" ADD CONSTRAINT "idempotency_records_actor_account_id_fkey" FOREIGN KEY ("actor_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_actor_account_id_fkey" FOREIGN KEY ("actor_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
