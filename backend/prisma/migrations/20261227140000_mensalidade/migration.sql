-- CreateTable
CREATE TABLE `Assinatura` (
    `id` VARCHAR(191) NOT NULL DEFAULT 'main',
    `valorMt` INTEGER NOT NULL,
    `dia` INTEGER NOT NULL DEFAULT 5,
    `inicio` VARCHAR(7) NOT NULL,
    `numero` VARCHAR(40) NOT NULL,
    `titular` VARCHAR(100) NULL,
    `ativa` BOOLEAN NOT NULL DEFAULT true,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MensalidadePaga` (
    `mes` VARCHAR(7) NOT NULL,
    `valorMt` INTEGER NOT NULL,
    `meio` VARCHAR(20) NOT NULL,
    `pagoEm` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`mes`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
