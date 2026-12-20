-- AlterTable
ALTER TABLE `User` ADD COLUMN `resetCodeHash` VARCHAR(191) NULL,
    ADD COLUMN `resetExpires` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `ShopSettings` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'main',
    `name` VARCHAR(191) NOT NULL DEFAULT 'Royal Cut Barbershop',
    `phone` VARCHAR(191) NULL,
    `whatsapp` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `instagram` VARCHAR(191) NULL,
    `facebook` VARCHAR(191) NULL,
    `tiktok` VARCHAR(191) NULL,
    `openingHours` TEXT NOT NULL,
    `slotIntervalMin` INTEGER NOT NULL DEFAULT 30,
    `pointsPerBooking` INTEGER NOT NULL DEFAULT 10,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
