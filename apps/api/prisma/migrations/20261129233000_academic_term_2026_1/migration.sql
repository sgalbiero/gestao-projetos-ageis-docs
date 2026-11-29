INSERT INTO "academic_terms" ("id", "code", "year", "semester", "active", "created_at", "updated_at")
VALUES (gen_random_uuid(), '1/2026', 2026, 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO UPDATE SET "active" = true, "updated_at" = CURRENT_TIMESTAMP;
