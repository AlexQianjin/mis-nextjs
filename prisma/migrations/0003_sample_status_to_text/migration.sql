-- Drop the default first: Postgres cannot cast an enum-typed default to text implicitly.
ALTER TABLE "Sample" ALTER COLUMN "status" DROP DEFAULT;

-- Convert the enum column to TEXT (explicit cast is required for enum -> text).
ALTER TABLE "Sample" ALTER COLUMN "status" SET DATA TYPE TEXT USING "status"::TEXT;

-- Restore the default as a plain string literal.
ALTER TABLE "Sample" ALTER COLUMN "status" SET DEFAULT 'LOGGED';

-- The enum type is no longer referenced by any column.
DROP TYPE "SampleStatus";
