ALTER TABLE "grades"
ADD COLUMN "classroom_activity_score" DECIMAL(5,2),
ADD COLUMN "exam_score" DECIMAL(5,2),
ADD COLUMN "interdisciplinary_score" DECIMAL(5,2);

ALTER TABLE "grades"
ADD CONSTRAINT "grades_breakdown_nonnegative_check" CHECK (
  ("classroom_activity_score" IS NULL OR "classroom_activity_score" >= 0) AND
  ("exam_score" IS NULL OR "exam_score" >= 0) AND
  ("interdisciplinary_score" IS NULL OR "interdisciplinary_score" >= 0)
),
ADD CONSTRAINT "grades_breakdown_consistency_check" CHECK (
  ("classroom_activity_score" IS NULL AND "exam_score" IS NULL AND "interdisciplinary_score" IS NULL)
  OR
  (
    "classroom_activity_score" IS NOT NULL AND
    "exam_score" IS NOT NULL AND
    "score" = "classroom_activity_score" + "exam_score" + COALESCE("interdisciplinary_score", 0) AND
    (
      ("component" = 'STAGE_1' AND "classroom_activity_score" <= 5 AND "exam_score" <= 15 AND "interdisciplinary_score" <= 5)
      OR ("component" = 'STAGE_2' AND "classroom_activity_score" <= 5 AND "exam_score" <= 15 AND "interdisciplinary_score" <= 10)
      OR ("component" = 'STAGE_3' AND "classroom_activity_score" <= 10 AND "exam_score" <= 25 AND "interdisciplinary_score" IS NULL)
    )
  )
);
