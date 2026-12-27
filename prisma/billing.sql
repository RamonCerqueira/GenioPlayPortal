-- CreateTable
CREATE TABLE "billing_plans" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "cents" INTEGER NOT NULL,
    "seats" INTEGER NOT NULL,
    "archived" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "billing_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscriptions" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "project" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "due" TEXT,
    "anchor" INTEGER NOT NULL DEFAULT 1,
    "grace" INTEGER NOT NULL DEFAULT 0,
    "manual" BOOLEAN NOT NULL DEFAULT false,
    "cancelled" BOOLEAN NOT NULL DEFAULT false,
    "users" INTEGER NOT NULL DEFAULT 0,
    "setupHash" TEXT,
    "synced" TIMESTAMP(3),
    "revision" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "subscription_receipts" (
    "id" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "due" TEXT NOT NULL,
    "cents" INTEGER NOT NULL,
    "reference" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "subscription_receipts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "billing_plans_productId_name_key" ON "billing_plans"("productId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "subscriptions_project_code_key" ON "subscriptions"("project", "code");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_receipts_entryId_key" ON "subscription_receipts"("entryId");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_receipts_reference_key" ON "subscription_receipts"("reference");

-- CreateIndex
CREATE UNIQUE INDEX "subscription_receipts_subscriptionId_due_key" ON "subscription_receipts"("subscriptionId", "due");

-- AddForeignKey
ALTER TABLE "billing_plans" ADD CONSTRAINT "billing_plans_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_planId_fkey" FOREIGN KEY ("planId") REFERENCES "billing_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_receipts" ADD CONSTRAINT "subscription_receipts_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscription_receipts" ADD CONSTRAINT "subscription_receipts_entryId_fkey" FOREIGN KEY ("entryId") REFERENCES "journal_entries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
