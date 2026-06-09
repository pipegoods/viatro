-- AlterTable
ALTER TABLE "Movement" ADD COLUMN     "cufe" TEXT,
ADD COLUMN     "issuerNit" TEXT,
ADD COLUMN     "invoiceNumber" TEXT;

-- CreateIndex
CREATE INDEX "Movement_cufe_idx" ON "Movement"("cufe");
