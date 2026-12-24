-- AlterTable
ALTER TABLE `Booking` ADD COLUMN `discountPct` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `priceMt` INTEGER NULL,
    ADD COLUMN `promotionId` VARCHAR(191) NULL,
    ADD COLUMN `promotionTitle` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `Promotion` ADD COLUMN `vipOnly` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `_PromotionToService` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_PromotionToService_AB_unique`(`A`, `B`),
    INDEX `_PromotionToService_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_PromotionToService` ADD CONSTRAINT `_PromotionToService_A_fkey` FOREIGN KEY (`A`) REFERENCES `Promotion`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_PromotionToService` ADD CONSTRAINT `_PromotionToService_B_fkey` FOREIGN KEY (`B`) REFERENCES `Service`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
