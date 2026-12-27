const { PrismaClient } = require("@prisma/client");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const assert = require("node:assert/strict");
const {
  BillingController,
  SyncController,
  nextDue,
} = require("../dist/modules/billing/billing.controller");
const { AuditService } = require("../dist/modules/audit/audit.service");
async function main() {
  const schema = "billingtest_" + randomUUID().replaceAll("-", "");
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set("schema", schema);
  const db = new PrismaClient({ datasourceUrl: url.href });
  await db.$executeRawUnsafe("CREATE SCHEMA " + schema);
  try {
    execFileSync(
      process.execPath,
      ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"],
      { env: { ...process.env, DATABASE_URL: url.href }, stdio: "inherit" },
    );
    const api = new BillingController(db, new AuditService(db)),
      sync = new SyncController(db);
    const u = await db.adminUser.create({
      data: {
        email: "test@example.invalid",
        name: "QA",
        passwordHash: "disabled",
      },
    });
    await db.ledgerAccount.createMany({
      data: [
        { code: "1.1.01", name: "Cash", type: "ASSET" },
        { code: "4.1.01", name: "Subscriptions", type: "REVENUE" },
      ],
    });
    const key = (process.env.MEUCOMERCIO_SYNC_KEY = randomUUID());
    const project = "meucomercio";
    const body = { stores: [{ code: "teste", name: "Teste", users: 2 }] };
    await assert.rejects(sync.sync("invalid", body));
    await sync.sync("Bearer " + key, body);
    const {
      stores: [s],
      plans: [plan],
    } = await api.list(u);
    assert.equal(s.due, null);
    await api.change(
      {
        action: "edit",
        project,
        id: s.id,
        revision: 1,
        planId: plan.id,
        grace: 3,
        due: "2028-01-31",
      },
      u,
    );
    const pay = {
      project,
      id: s.id,
      revision: 2,
      action: "paid",
      reference: "PIX-test",
      method: "PIX",
      cents: 5990,
    };
    const result = await Promise.allSettled([
      api.change(pay, u),
      api.change(pay, u),
    ]);
    assert.equal(result.filter((x) => x.status === "fulfilled").length, 1);
    assert.equal((await api.list(u)).stores[0].due, "2028-02-29");
    assert.equal(nextDue("2028-02-29", 31), "2028-03-31");
    await assert.rejects(api.change({ ...pay, revision: 3 }, u));
    assert.equal(await db.journalEntry.count(), 1);
    assert.equal(await db.journalLine.count(), 2);
    await api.change({ action: "block", id: s.id, revision: 3, project }, u);
    assert.equal((await sync.sync("Bearer " + key, body))[0].blocked, true);
    await api.change({ action: "release", id: s.id, revision: 4, project }, u);
    assert.equal((await sync.sync("Bearer " + key, body))[0].blocked, false);
    const newShop = {
      action: "create",
      project,
      planId: plan.id,
      name: "Loja teste",
      document: "12.345.678/0001-95",
      grace: 0,
      due: null,
    };
    await assert.rejects(
      api.change({ ...newShop, document: "00000000000" }, u),
    );
    await api.change(newShop, u);
    await assert.rejects(api.change(newShop, u));
    const pending = (await api.list(u)).stores.find((x) => x.ending === "0195");
    assert.equal(pending.issued, false);
    const generated = await api.change(
      { action: "issue", project, id: pending.id, revision: 1 },
      u,
    );
    assert.ok(generated.initial.length >= 16);
    assert.ok(
      (await sync.sync("Bearer " + key, body)).find(
        (x) => x.document === "12345678000195",
      ).setupHash,
    );
    const issued = (await api.list(u)).stores.find((x) => x.id === pending.id);
    assert.ok(!("setupHash" in issued));
    const recover = {
      action: "recover",
      project,
      id: issued.id,
      revision: 2,
      confirm: "0195",
      reason: "Recuperação solicitada",
    };
    await assert.rejects(api.change({ ...recover, confirm: "0000" }, u));
    const reset = await api.change(recover, u);
    assert.notEqual(reset.initial, generated.initial);
    const row = (await sync.sync("Bearer " + key, body)).find(
      (x) => x.code === issued.code,
    );
    const ack = {
      code: issued.code,
      name: issued.name,
      users: 1,
      applied: require("node:crypto")
        .createHash("sha256")
        .update(row.setupHash)
        .digest("hex"),
    };
    assert.equal(
      (await sync.sync("Bearer " + key, { stores: [ack] })).find(
        (x) => x.code === issued.code,
      ).setupHash,
      null,
    );
    const receipt = (await api.list(u)).stores.find((x) => x.id === s.id)
      .receipts[0];
    const undo = {
      project,
      id: s.id,
      action: "reverse",
      revision: 5,
      receipt: receipt.id,
      reason: "Correção de teste",
    };
    await api.change(undo, u);
    await assert.rejects(api.change(undo, u));
    assert.equal(
      (await api.list(u)).stores.find((x) => x.id === s.id).due,
      "2028-01-31",
    );
    assert.equal(await db.journalEntry.count(), 2);
    await api.change({ ...pay, reference: "PIX-correto", revision: 6 }, u);
    console.log(
      "OK: sincronização, Pix, duplicidade, lançamento, bloqueio, nova loja",
    );
  } finally {
    await db.$executeRawUnsafe("DROP SCHEMA " + schema + " CASCADE");
    await db.$disconnect();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
