-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('clipper', 'admin');

-- CreateEnum
CREATE TYPE "ClipStatus" AS ENUM ('pending', 'accepted', 'rejected');

-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('youtube', 'tiktok', 'instagram');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'clipper',
    "avatar_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clips" (
    "id" TEXT NOT NULL,
    "submitter_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "platform" "Platform" NOT NULL,
    "platform_video_id" TEXT NOT NULL,
    "title" TEXT,
    "thumbnail_url" TEXT,
    "status" "ClipStatus" NOT NULL DEFAULT 'pending',
    "reviewed_by" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "rejection_reason" TEXT,
    "current_views" BIGINT NOT NULL DEFAULT 0,
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "clips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_view_snapshots" (
    "id" TEXT NOT NULL,
    "clip_id" TEXT NOT NULL,
    "view_count" BIGINT NOT NULL,
    "delta" BIGINT NOT NULL DEFAULT 0,
    "captured_at" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_view_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "clips_status_idx" ON "clips"("status");

-- CreateIndex
CREATE INDEX "clips_submitter_id_idx" ON "clips"("submitter_id");

-- CreateIndex
CREATE INDEX "clips_platform_idx" ON "clips"("platform");

-- CreateIndex
CREATE INDEX "clips_submitted_at_idx" ON "clips"("submitted_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "clips_platform_platform_video_id_key" ON "clips"("platform", "platform_video_id");

-- CreateIndex
CREATE INDEX "daily_view_snapshots_clip_id_captured_at_idx" ON "daily_view_snapshots"("clip_id", "captured_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "daily_view_snapshots_clip_id_captured_at_key" ON "daily_view_snapshots"("clip_id", "captured_at");

-- AddForeignKey
ALTER TABLE "clips" ADD CONSTRAINT "clips_submitter_id_fkey" FOREIGN KEY ("submitter_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clips" ADD CONSTRAINT "clips_reviewed_by_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "daily_view_snapshots" ADD CONSTRAINT "daily_view_snapshots_clip_id_fkey" FOREIGN KEY ("clip_id") REFERENCES "clips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
