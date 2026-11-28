/*
  Warnings:

  - You are about to drop the `ShoppingListEntry` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `ShoppingListEntry` DROP FOREIGN KEY `ShoppingListEntry_recipeId_fkey`;

-- DropForeignKey
ALTER TABLE `ShoppingListEntry` DROP FOREIGN KEY `ShoppingListEntry_userId_fkey`;

-- DropTable
DROP TABLE `ShoppingListEntry`;

-- CreateTable
CREATE TABLE `ShoppingItem` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `recipeId` VARCHAR(191) NULL,
    `name` VARCHAR(50) NOT NULL,
    `quantity` DOUBLE NULL,
    `unit` VARCHAR(20) NULL,
    `amountText` VARCHAR(50) NOT NULL,
    `isChecked` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ShoppingItem_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ShoppingItem` ADD CONSTRAINT `ShoppingItem_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ShoppingItem` ADD CONSTRAINT `ShoppingItem_recipeId_fkey` FOREIGN KEY (`recipeId`) REFERENCES `Recipe`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
