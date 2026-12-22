-- Permite registrar entregas a membros e desativar itens sem apagar o histórico.
ALTER TYPE "DestinationType" ADD VALUE 'MEMBER';
ALTER TABLE "StockMovement" ADD COLUMN "memberRecipientId" UUID;
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_memberRecipientId_fkey" FOREIGN KEY ("memberRecipientId") REFERENCES "Member"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "BagTemplateItem" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
