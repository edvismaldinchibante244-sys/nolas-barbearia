-- CreateTable
CREATE TABLE `PrestadorChave` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'main',
    `cifra` VARCHAR(255) NOT NULL,
    `confirmada` BOOLEAN NOT NULL DEFAULT false,
    `ultimoPasso` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PrestadorRegisto` (
    `id` VARCHAR(191) NOT NULL,
    `quando` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `rede` VARCHAR(64) NOT NULL,
    `certo` BOOLEAN NOT NULL,
    `oque` VARCHAR(120) NOT NULL,

    INDEX `PrestadorRegisto_quando_idx`(`quando`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
