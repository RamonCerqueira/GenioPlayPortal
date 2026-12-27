BEGIN;
ALTER TABLE subscription_receipts ADD "reversedAt" timestamp(3), ADD "reversedBy" text, ADD reason text, ADD cycle int NOT NULL DEFAULT 0, ADD "reversalId" text REFERENCES journal_entries(id);
CREATE UNIQUE INDEX "subscription_receipts_reversalId_key" ON subscription_receipts("reversalId");
CREATE UNIQUE INDEX "receipt_cycle" ON subscription_receipts("subscriptionId",due,cycle);
DROP INDEX "subscription_receipts_subscriptionId_due_key";
COMMIT;
