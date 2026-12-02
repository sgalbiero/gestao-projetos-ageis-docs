ALTER TABLE "accounts"
ADD COLUMN "roles" "Role"[] NOT NULL DEFAULT ARRAY[]::"Role"[];

UPDATE "accounts"
SET "roles" = ARRAY["role"]::"Role"[];

ALTER TABLE "accounts"
ADD CONSTRAINT "accounts_roles_not_empty"
CHECK (cardinality("roles") > 0),
ADD CONSTRAINT "accounts_primary_role_in_roles"
CHECK ("role" = ANY("roles"));
