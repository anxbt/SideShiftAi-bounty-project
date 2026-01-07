-- CreateEnum
CREATE TYPE "ShiftStatus" AS ENUM ('CREATED', 'AWAITING_DEPOSIT', 'DEPOSIT_DETECTED', 'SETTLING', 'SETTLED', 'FAILED', 'REFUNDED');

-- CreateTable
CREATE TABLE "Shift" (
    "id" TEXT NOT NULL,
    "shiftId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "depositCoin" TEXT NOT NULL,
    "depositNetwork" TEXT NOT NULL,
    "settleCoin" TEXT NOT NULL,
    "settleNetwork" TEXT NOT NULL,
    "depositAddress" TEXT NOT NULL,
    "settleAddress" TEXT NOT NULL,
    "depositAmount" DECIMAL(65,30) NOT NULL,
    "settleAmount" DECIMAL(65,30),
    "status" "ShiftStatus" NOT NULL DEFAULT 'CREATED',
    "sideShiftStatus" TEXT,
    "depositHash" TEXT,
    "settleHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "depositAt" TIMESTAMP(3),
    "settledAt" TIMESTAMP(3),
    "errorMessage" TEXT,

    CONSTRAINT "Shift_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Shift_shiftId_key" ON "Shift"("shiftId");

-- CreateIndex
CREATE INDEX "Shift_userId_idx" ON "Shift"("userId");

-- CreateIndex
CREATE INDEX "Shift_status_idx" ON "Shift"("status");

-- CreateIndex
CREATE INDEX "Shift_createdAt_idx" ON "Shift"("createdAt");

-- AddForeignKey
ALTER TABLE "Shift" ADD CONSTRAINT "Shift_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
