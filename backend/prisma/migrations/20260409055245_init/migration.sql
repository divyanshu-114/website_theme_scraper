-- CreateTable
CREATE TABLE "ScrapedSite" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "rawHtml" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "extractionStatus" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScrapedSite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DesignToken" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "colors" JSONB NOT NULL DEFAULT '{}',
    "typography" JSONB NOT NULL DEFAULT '{}',
    "spacing" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DesignToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LockedToken" (
    "id" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "lockedFields" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LockedToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VersionHistory" (
    "id" TEXT NOT NULL,
    "tokenId" TEXT NOT NULL,
    "beforeState" JSONB NOT NULL,
    "afterState" JSONB NOT NULL,
    "changeType" TEXT NOT NULL DEFAULT 'update',
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VersionHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ScrapedSite_url_idx" ON "ScrapedSite"("url");

-- CreateIndex
CREATE INDEX "DesignToken_siteId_idx" ON "DesignToken"("siteId");

-- CreateIndex
CREATE INDEX "LockedToken_tokenId_idx" ON "LockedToken"("tokenId");

-- CreateIndex
CREATE UNIQUE INDEX "LockedToken_tokenId_key" ON "LockedToken"("tokenId");

-- CreateIndex
CREATE INDEX "VersionHistory_tokenId_idx" ON "VersionHistory"("tokenId");

-- AddForeignKey
ALTER TABLE "DesignToken" ADD CONSTRAINT "DesignToken_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "ScrapedSite"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LockedToken" ADD CONSTRAINT "LockedToken_tokenId_fkey" FOREIGN KEY ("tokenId") REFERENCES "DesignToken"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VersionHistory" ADD CONSTRAINT "VersionHistory_tokenId_fkey" FOREIGN KEY ("tokenId") REFERENCES "DesignToken"("id") ON DELETE CASCADE ON UPDATE CASCADE;
