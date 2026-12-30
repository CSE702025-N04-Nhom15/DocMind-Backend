BEGIN;

ALTER TABLE "users" ADD COLUMN "updated_at" TIMESTAMP(3);
ALTER TABLE "documents" ADD COLUMN "updated_at" TIMESTAMP(3);

UPDATE "users" SET "updated_at" = "created_at";
UPDATE "documents" SET "updated_at" = "created_at";

ALTER TABLE "users"
  ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updated_at" SET NOT NULL;
ALTER TABLE "documents"
  ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updated_at" SET NOT NULL;

-- Keep direct SQL writes in sync with Prisma, including updates in a long transaction.
CREATE FUNCTION docmind_touch_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := clock_timestamp() AT TIME ZONE 'UTC';
  RETURN NEW;
END;
$$;

CREATE TRIGGER users_touch_updated_at BEFORE UPDATE ON "users"
FOR EACH ROW EXECUTE FUNCTION docmind_touch_updated_at();

CREATE TRIGGER documents_touch_updated_at BEFORE UPDATE ON "documents"
FOR EACH ROW EXECUTE FUNCTION docmind_touch_updated_at();

COMMIT;
