/*
  Warnings:

  - You are about to alter the column `servings` on the `Recipe` table. The data in that column could be lost. The data in that column will be cast from `Int` to `Double`.

*/
-- AlterTable
ALTER TABLE `Recipe` MODIFY `servings` DOUBLE NOT NULL DEFAULT 2;
