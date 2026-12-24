CREATE TABLE "PromotionalSlide" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "imageUrl" TEXT NOT NULL DEFAULT '',
    "buttonLabel" TEXT,
    "destinationUrl" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "durationSeconds" INTEGER NOT NULL DEFAULT 30,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "productId" TEXT,
    "categoryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromotionalSlide_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PromotionalSlide_active_displayOrder_idx" ON "PromotionalSlide"("active", "displayOrder");
CREATE INDEX "PromotionalSlide_productId_idx" ON "PromotionalSlide"("productId");
CREATE INDEX "PromotionalSlide_categoryId_idx" ON "PromotionalSlide"("categoryId");

ALTER TABLE "PromotionalSlide" ADD CONSTRAINT "PromotionalSlide_productId_fkey"
    FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "PromotionalSlide" ADD CONSTRAINT "PromotionalSlide_categoryId_fkey"
    FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
