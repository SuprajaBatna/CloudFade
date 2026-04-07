-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'CLOUD_PROVIDER';

-- CreateTable
CREATE TABLE "StorageFile" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "bucket" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "contentType" TEXT,
    "ownerId" TEXT NOT NULL,
    "expiryDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StorageFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StorageFile_key_key" ON "StorageFile"("key");

-- AddForeignKey
ALTER TABLE "StorageFile" ADD CONSTRAINT "StorageFile_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
