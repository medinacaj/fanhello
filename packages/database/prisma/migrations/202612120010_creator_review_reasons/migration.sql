ALTER TABLE creator_profiles ADD COLUMN review_version uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE creator_review_log ADD COLUMN reason text;
ALTER TABLE creator_review_log DROP CONSTRAINT creator_review_log_decision_check;
ALTER TABLE creator_review_log ADD CONSTRAINT creator_review_log_decision_check
  CHECK (decision IN ('ACTIVE','SUSPENDED','REJECTED'));
ALTER TABLE creator_review_log ADD CONSTRAINT creator_review_log_reason_check
  CHECK ((reason IS NULL OR char_length(reason) BETWEEN 1 AND 500)
    AND (decision <> 'REJECTED' OR (reason IS NOT NULL AND length(btrim(reason)) > 0)));
