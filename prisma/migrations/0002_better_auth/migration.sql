BEGIN;

UPDATE "User" SET "name" = COALESCE("name", ''), "email" = LOWER("email");
ALTER TABLE "User"
    ALTER COLUMN "name" SET NOT NULL,
    ALTER COLUMN "emailVerified" TYPE BOOLEAN USING ("emailVerified" IS NOT NULL),
    ALTER COLUMN "emailVerified" SET NOT NULL,
    ALTER COLUMN "emailVerified" SET DEFAULT false;

ALTER TABLE "Account" RENAME COLUMN "provider" TO "providerId";
ALTER TABLE "Account" RENAME COLUMN "providerAccountId" TO "accountId";
ALTER TABLE "Account" RENAME COLUMN "access_token" TO "accessToken";
ALTER TABLE "Account" RENAME COLUMN "refresh_token" TO "refreshToken";
ALTER TABLE "Account" RENAME COLUMN "id_token" TO "idToken";
ALTER TABLE "Account" RENAME COLUMN "expires_at" TO "accessTokenExpiresAt";
ALTER TABLE "Account"
    DROP CONSTRAINT "Account_pkey",
    DROP COLUMN "type",
    DROP COLUMN "token_type",
    DROP COLUMN "session_state",
    ALTER COLUMN "accessTokenExpiresAt" TYPE TIMESTAMP(3)
        USING (to_timestamp("accessTokenExpiresAt") AT TIME ZONE 'UTC'),
    ADD COLUMN "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    ADD COLUMN "password" TEXT,
    ADD COLUMN "refreshTokenExpiresAt" TIMESTAMP(3),
    ADD CONSTRAINT "Account_pkey" PRIMARY KEY ("id");
ALTER TABLE "Account" ALTER COLUMN "id" DROP DEFAULT;
CREATE UNIQUE INDEX "Account_providerId_accountId_key" ON "Account"("providerId", "accountId");
CREATE INDEX "Account_userId_idx" ON "Account"("userId");

-- Only bcrypt hashes could authenticate through the previous credentials provider.
INSERT INTO "Account" ("id", "userId", "providerId", "accountId", "password", "updatedAt")
SELECT gen_random_uuid()::text, "id", 'credential', "id", "password", CURRENT_TIMESTAMP
FROM "User"
WHERE "password" ~ '^\$2[ab]\$[0-9]{2}\$[./A-Za-z0-9]{53}$';
ALTER TABLE "User" DROP COLUMN "password";

ALTER TABLE "Session" RENAME COLUMN "sessionToken" TO "token";
ALTER INDEX "Session_sessionToken_key" RENAME TO "Session_token_key";
ALTER TABLE "Session" RENAME COLUMN "expires" TO "expiresAt";
ALTER TABLE "Session"
    ADD COLUMN "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    ADD COLUMN "ipAddress" TEXT,
    ADD COLUMN "userAgent" TEXT,
    ADD CONSTRAINT "Session_pkey" PRIMARY KEY ("id");
ALTER TABLE "Session" ALTER COLUMN "id" DROP DEFAULT;
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

ALTER TABLE "VerificationToken" RENAME TO "Verification";
ALTER TABLE "Verification" RENAME COLUMN "token" TO "value";
ALTER TABLE "Verification" RENAME COLUMN "expires" TO "expiresAt";
ALTER TABLE "Verification"
    DROP CONSTRAINT "VerificationToken_pkey",
    ADD COLUMN "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD CONSTRAINT "Verification_pkey" PRIMARY KEY ("id");
ALTER TABLE "Verification" ALTER COLUMN "id" DROP DEFAULT, ALTER COLUMN "updatedAt" DROP DEFAULT;
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");

COMMIT;
