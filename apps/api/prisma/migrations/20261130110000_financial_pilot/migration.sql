CREATE TYPE "ScholarshipScope" AS ENUM ('COURSE', 'CHARGE');
CREATE TYPE "ScholarshipStatus" AS ENUM ('ACTIVE', 'REVOKED');
CREATE TYPE "TuitionChargeStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED', 'SCHOLARSHIP_EXEMPT');

CREATE TABLE "scholarship_benefits" (
  "id" UUID NOT NULL,
  "enrollment_id" UUID NOT NULL,
  "charge_id" UUID,
  "scope" "ScholarshipScope" NOT NULL,
  "percentage" INTEGER NOT NULL,
  "starts_on" DATE,
  "ends_on" DATE,
  "status" "ScholarshipStatus" NOT NULL DEFAULT 'ACTIVE',
  "granted_by_account_id" UUID NOT NULL,
  "revoked_by_account_id" UUID,
  "revoked_at" TIMESTAMPTZ(6),
  "revocation_reason" VARCHAR(500),
  "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "scholarship_benefits_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "scholarship_percentage_range" CHECK ("percentage" BETWEEN 1 AND 100),
  CONSTRAINT "scholarship_scope_fields" CHECK (
    ("scope" = 'COURSE' AND "charge_id" IS NULL AND "starts_on" IS NOT NULL)
    OR ("scope" = 'CHARGE' AND "charge_id" IS NOT NULL AND "starts_on" IS NULL AND "ends_on" IS NULL)
  ),
  CONSTRAINT "scholarship_date_range" CHECK ("ends_on" IS NULL OR "starts_on" <= "ends_on"),
  CONSTRAINT "scholarship_revocation_fields" CHECK (
    ("status" = 'ACTIVE' AND "revoked_at" IS NULL AND "revoked_by_account_id" IS NULL AND "revocation_reason" IS NULL)
    OR ("status" = 'REVOKED' AND "revoked_at" IS NOT NULL AND "revoked_by_account_id" IS NOT NULL AND "revocation_reason" IS NOT NULL)
  )
);

CREATE TABLE "tuition_charges" (
  "id" UUID NOT NULL,
  "student_id" UUID NOT NULL,
  "enrollment_id" UUID NOT NULL,
  "reference_month" DATE NOT NULL,
  "due_on" DATE NOT NULL,
  "original_amount" DECIMAL(12,2) NOT NULL,
  "applied_scholarship_percentage" INTEGER NOT NULL DEFAULT 0,
  "scholarship_amount" DECIMAL(12,2) NOT NULL DEFAULT 0,
  "final_amount" DECIMAL(12,2) NOT NULL,
  "status" "TuitionChargeStatus" NOT NULL DEFAULT 'PENDING',
  "applied_scholarship_id" UUID,
  "created_by_account_id" UUID NOT NULL,
  "cancelled_by_account_id" UUID,
  "cancelled_at" TIMESTAMPTZ(6),
  "cancellation_reason" VARCHAR(500),
  "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL,
  CONSTRAINT "tuition_charges_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tuition_charge_amounts" CHECK (
    "original_amount" > 0 AND "scholarship_amount" >= 0 AND "final_amount" >= 0
    AND "scholarship_amount" <= "original_amount"
    AND "final_amount" = "original_amount" - "scholarship_amount"
  ),
  CONSTRAINT "tuition_charge_percentage" CHECK ("applied_scholarship_percentage" BETWEEN 0 AND 100),
  CONSTRAINT "tuition_charge_reference_month" CHECK (EXTRACT(DAY FROM "reference_month") = 1),
  CONSTRAINT "tuition_charge_status_fields" CHECK (
    ("status" = 'CANCELLED' AND "cancelled_at" IS NOT NULL AND "cancelled_by_account_id" IS NOT NULL AND "cancellation_reason" IS NOT NULL)
    OR ("status" <> 'CANCELLED' AND "cancelled_at" IS NULL AND "cancelled_by_account_id" IS NULL AND "cancellation_reason" IS NULL)
  ),
  CONSTRAINT "tuition_charge_exemption" CHECK (
    ("status" = 'SCHOLARSHIP_EXEMPT' AND "applied_scholarship_percentage" = 100 AND "final_amount" = 0)
    OR "status" <> 'SCHOLARSHIP_EXEMPT'
  )
);

CREATE TABLE "payment_confirmations" (
  "id" UUID NOT NULL,
  "charge_id" UUID NOT NULL,
  "confirmed_by_account_id" UUID NOT NULL,
  "confirmed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "payment_confirmations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tuition_charges_enrollment_id_reference_month_key" ON "tuition_charges"("enrollment_id", "reference_month");
CREATE INDEX "tuition_charges_status_due_on_idx" ON "tuition_charges"("status", "due_on");
CREATE INDEX "tuition_charges_student_id_reference_month_idx" ON "tuition_charges"("student_id", "reference_month");
CREATE INDEX "scholarship_benefits_enrollment_id_status_starts_on_ends_on_idx" ON "scholarship_benefits"("enrollment_id", "status", "starts_on", "ends_on");
CREATE INDEX "scholarship_benefits_charge_id_status_idx" ON "scholarship_benefits"("charge_id", "status");
CREATE UNIQUE INDEX "payment_confirmations_charge_id_key" ON "payment_confirmations"("charge_id");
CREATE INDEX "payment_confirmations_confirmed_by_account_id_confirmed_at_idx" ON "payment_confirmations"("confirmed_by_account_id", "confirmed_at");

ALTER TABLE "scholarship_benefits" ADD CONSTRAINT "scholarship_benefits_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "student_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "scholarship_benefits" ADD CONSTRAINT "scholarship_benefits_charge_id_fkey" FOREIGN KEY ("charge_id") REFERENCES "tuition_charges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "scholarship_benefits" ADD CONSTRAINT "scholarship_benefits_granted_by_account_id_fkey" FOREIGN KEY ("granted_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "scholarship_benefits" ADD CONSTRAINT "scholarship_benefits_revoked_by_account_id_fkey" FOREIGN KEY ("revoked_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tuition_charges" ADD CONSTRAINT "tuition_charges_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tuition_charges" ADD CONSTRAINT "tuition_charges_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "student_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tuition_charges" ADD CONSTRAINT "tuition_charges_applied_scholarship_id_fkey" FOREIGN KEY ("applied_scholarship_id") REFERENCES "scholarship_benefits"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tuition_charges" ADD CONSTRAINT "tuition_charges_created_by_account_id_fkey" FOREIGN KEY ("created_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "tuition_charges" ADD CONSTRAINT "tuition_charges_cancelled_by_account_id_fkey" FOREIGN KEY ("cancelled_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payment_confirmations" ADD CONSTRAINT "payment_confirmations_charge_id_fkey" FOREIGN KEY ("charge_id") REFERENCES "tuition_charges"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "payment_confirmations" ADD CONSTRAINT "payment_confirmations_confirmed_by_account_id_fkey" FOREIGN KEY ("confirmed_by_account_id") REFERENCES "accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
