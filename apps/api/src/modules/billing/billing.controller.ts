import {
  Body,
  Controller,
  Get,
  Post,
  Headers,
  UseGuards,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
  ConflictException,
  Header,
} from "@nestjs/common";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { documentCode } from "./document";
import { promisify } from "node:util";
import { PrismaService } from "../../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import {
  JwtAuthGuard,
  RolesGuard,
  Roles,
  CurrentUser,
} from "../identity/guards";
import type { AuthenticatedRequestUser } from "../identity/guards";

function check(ok: unknown, msg = "Confira os dados."): asserts ok {
  if (!ok) throw new BadRequestException(msg);
}
const valid = (s: unknown, max = 80): s is string =>
  typeof s === "string" && s.trim().length >= 2 && s.length <= max;
const integer = (n: number, min: number, max: number) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const code = (v: string) =>
  typeof v === "string" && /^[a-z0-9-]{3,40}$/.test(v);
const date = (d: string) =>
  /^20\d\d-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d;
export function nextDue(due: string, anchor: number) {
  const d = new Date(due);
  d.setUTCMonth(d.getUTCMonth() + 2, 0);
  d.setUTCDate(Math.min(anchor, d.getUTCDate()));
  return d.toISOString().slice(0, 10);
}
const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
async function secret(pass: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await promisify(scrypt)(pass, salt, 64)) as Buffer;
  return salt + ":" + key.toString("hex");
}
async function admin(db: PrismaService, u: AuthenticatedRequestUser) {
  const current = await db.adminUser.findUnique({ where: { id: u.id } });
  if (!current?.isActive || current.role !== "SUPER_ADMIN")
    throw new ForbiddenException();
}
@Controller("subscriptions")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles("SUPER_ADMIN")
export class BillingController {
  constructor(
    private db: PrismaService,
    private audit: AuditService,
  ) {}
  @Get() @Header("Cache-Control", "no-store") async list(
    @CurrentUser() u: AuthenticatedRequestUser,
  ) {
    await admin(this.db, u);
    const projects = await this.db.product.findMany({
      select: { id: true, slug: true, name: true },
      orderBy: { name: "asc" },
    });
    const plans = await this.db.billingPlan.findMany({
      orderBy: { name: "asc" },
    });
    const stores = await this.db.subscription.findMany({
      include: { receipts: { orderBy: { created: "desc" } } },
      orderBy: { name: "asc" },
    });
    return {
      projects,
      plans,
      stores: stores.map(({ setupHash, document, ...rest }) => ({
        ...rest,
        issued: !!setupHash || !!rest.synced,
        pending: !!setupHash,
        ending: document?.slice(-4),
      })),
      today: today(),
    };
  }
  @Post() @Header("Cache-Control", "no-store") async change(
    @Body() b: Record<string, any>,
    @CurrentUser() u: AuthenticatedRequestUser,
  ) {
    await admin(this.db, u);
    check(b && valid(b.action) && valid(b.project));
    const product = await this.db.product.findUnique({
      where: { slug: b.project },
    });
    check(product, "Projeto não encontrado.");
    const project = product.slug;
    const action = b.action;
    const mc = project === "meucomercio";
    const initial =
      ["issue", "recover"].includes(action) && mc
        ? randomBytes(15).toString("base64url")
        : null;
    const setupHash = initial ? await secret(initial) : null;
    const result = await this.db
      .$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${project}))`;
        if (action === "plan") {
          check(
            valid(b.name) &&
              integer(b.cents, 1, 100000000) &&
              integer(b.seats, 1, 5000),
          );
          return tx.billingPlan.create({
            data: {
              productId: product.id,
              name: b.name.trim(),
              cents: b.cents,
              seats: b.seats,
            },
          });
        }
        if (action === "archive") {
          check(valid(b.id));
          const plan = await tx.billingPlan.findFirst({
            where: { id: b.id, productId: product.id },
          });
          check(plan);
          return tx.billingPlan.update({
            where: { id: plan.id },
            data: { archived: !plan.archived },
          });
        }
        if (action === "create" || action === "edit") {
          check(
            valid(b.planId) &&
              integer(b.grace, 0, 90) &&
              (b.due === null || date(b.due)),
          );
          const plan = await tx.billingPlan.findFirst({
            where: { id: b.planId, productId: product.id, archived: false },
          });
          check(plan, "Escolha um plano ativo deste projeto.");
          const settings = {
            planId: plan.id,
            grace: b.grace,
            due: b.due,
            anchor: b.due ? Number(b.due.slice(8)) : 1,
          };
          if (action === "create") {
            const document = mc ? documentCode(b.document) : null;
            check(!mc || document, "CPF ou CNPJ inválido. Confira os dígitos.");
            check((mc || code(b.code)) && valid(b.name));
            return tx.subscription.create({
              data: {
                ...settings,
                name: b.name.trim(),
                code: mc ? "mc-" + randomBytes(12).toString("hex") : b.code,
                document,
                project,
                setupHash,
              },
              select: { id: true },
            });
          }
        }
        check(valid(b.id) && integer(b.revision, 1, 2147483647));
        const s = await tx.subscription.findFirst({
          where: { id: b.id, project },
          include: { plan: true },
        });
        check(s);
        if (s.revision !== b.revision)
          throw new ConflictException("Dados alterados. Atualize o painel.");
        const revision = { increment: 1 };
        const where = { id: s.id };
        if (action === "recover") {
          check(
            mc &&
              s.document &&
              !s.cancelled &&
              setupHash &&
              b.confirm === s.document.slice(-4) &&
              valid(b.reason, 200) &&
              b.reason.trim().length >= 8,
            "Confira o final do documento e informe o motivo da troca.",
          );
          return tx.subscription.update({
            where,
            data: { setupHash, revision },
            select: { id: true },
          });
        }
        if (action === "reverse") {
          check(
            valid(b.reason, 200) &&
              b.reason.trim().length >= 8 &&
              valid(b.receipt),
            "Informe o motivo da correção.",
          );
          const receipt = await tx.subscriptionReceipt.findFirst({
            where: { subscriptionId: s.id, cycle: 0 },
            orderBy: { created: "desc" },
            include: { entry: { include: { lines: true } } },
          });
          check(
            receipt &&
              receipt.id === b.receipt &&
              s.due === nextDue(receipt.due, s.anchor),
            "Somente a última baixa sem alteração de vencimento pode ser corrigida.",
          );
          const correction = await tx.journalEntry.create({
            data: {
              source: receipt.entry.source,
              description:
                "Correção de baixa · " + s.name + " · " + b.reason.trim(),
              reference: receipt.reference,
              idempotencyKey: "subscription:reverse:" + receipt.id,
              competenceDate: new Date(),
              settledAt: new Date(),
              lines: {
                create: receipt.entry.lines.map((l) => ({
                  accountId: l.accountId,
                  productId: l.productId,
                  debitCents: l.creditCents,
                  creditCents: l.debitCents,
                })),
              },
            },
          });
          await tx.subscriptionReceipt.update({
            where: { id: receipt.id },
            data: {
              reversedAt: new Date(),
              reversedBy: u.email,
              reason: b.reason.trim(),
              reversalId: correction.id,
              cycle: s.revision,
            },
          });
          return tx.subscription.update({
            where,
            data: { due: receipt.due, revision },
            select: { id: true },
          });
        }
        if (action === "document") {
          const document = documentCode(b.document);
          check(mc && !s.document && document, "Confira o CPF ou CNPJ.");
          return tx.subscription.update({
            where,
            data: { document, revision },
            select: { id: true },
          });
        }
        if (action === "issue") {
          check(
            mc && s.document && !s.synced && !s.cancelled && setupHash,
            "Senha inicial indisponível.",
          );
          return tx.subscription.update({
            where,
            data: { setupHash, revision },
            select: { id: true },
          });
        }
        if (action === "edit") {
          const plan = await tx.billingPlan.findUniqueOrThrow({
            where: { id: b.planId },
          });
          check(
            plan.seats >= s.users,
            "Há mais usuários ativos do que vagas neste plano.",
          );
          return tx.subscription.update({
            where,
            data: {
              planId: plan.id,
              due: b.due,
              grace: b.grace,
              anchor:
                b.due === s.due ? s.anchor : b.due ? Number(b.due.slice(8)) : 1,
              revision,
            },
            select: { id: true },
          });
        }
        if (["block", "release", "cancel", "resume"].includes(action)) {
          return tx.subscription.update({
            where,
            data: {
              revision,
              ...(action === "block" || action === "release"
                ? { manual: action === "block" }
                : { cancelled: action === "cancel" }),
            },
            select: { id: true },
          });
        }
        check(
          action === "paid" &&
            s.due &&
            !s.cancelled &&
            valid(b.reference, 120) &&
            b.cents === s.plan.cents &&
            ["PIX", "MANUAL"].includes(b.method),
          "Confira valor, vencimento e referência do pagamento.",
        );
        const cash = await tx.ledgerAccount.findUniqueOrThrow({
          where: { code: "1.1.01" },
        });
        const revenue = await tx.ledgerAccount.findUniqueOrThrow({
          where: { code: "4.1.01" },
        });
        const amount = BigInt(s.plan.cents);
        const reference = b.reference.trim();
        const entry = await tx.journalEntry.create({
          data: {
            idempotencyKey:
              "subscription:" + s.id + ":" + s.due + ":" + s.revision,
            reference,
            description: product.name + " · " + s.name + " · " + s.due,
            competenceDate: new Date(),
            settledAt: new Date(),
            source: b.method,
            lines: {
              create: [
                {
                  productId: product.id,
                  accountId: cash.id,
                  debitCents: amount,
                  creditCents: 0n,
                },
                {
                  productId: product.id,
                  accountId: revenue.id,
                  debitCents: 0n,
                  creditCents: amount,
                },
              ],
            },
          },
        });
        await tx.subscriptionReceipt.create({
          data: {
            subscriptionId: s.id,
            entryId: entry.id,
            due: s.due,
            cents: s.plan.cents,
            reference,
            actor: u.email,
          },
        });
        return tx.subscription.update({
          where,
          data: { due: nextDue(s.due, s.anchor), revision },
          select: { id: true },
        });
      })
      .catch((e) => {
        if (e.code === "P2002")
          throw new ConflictException(
            "Código, plano ou pagamento já registrado.",
          );
        throw e;
      });
    await this.audit.record({
      actorId: u.id,
      actorEmail: u.email,
      action: "SUBSCRIPTION_" + action.toUpperCase(),
      entityType: "Subscription",
      entityId: result.id,
      metadata: {
        project,
        reference: b.reference ?? null,
        due: b.due ?? null,
        planId: b.planId ?? null,
        reason: b.reason ?? null,
        receipt: b.receipt ?? null,
      },
    });
    return { ok: true, initial };
  }
}

@Controller("licenses")
export class SyncController {
  constructor(private db: PrismaService) {}
  @Post("meucomercio")
  @Header("Cache-Control", "no-store")
  async sync(
    @Headers("authorization") header: string,
    @Body()
    body: {
      stores: { code: string; name: string; users: number; applied?: string }[];
    },
  ) {
    const key = process.env.MEUCOMERCIO_SYNC_KEY;
    const expected = Buffer.from("Bearer " + key),
      actual = Buffer.from(header || "");
    if (
      !key ||
      key.length < 32 ||
      expected.length !== actual.length ||
      !timingSafeEqual(expected, actual)
    )
      throw new UnauthorizedException();
    check(
      Array.isArray(body?.stores) &&
        body.stores.every(
          (s) => code(s.code) && valid(s.name) && integer(s.users, 0, 100000),
        ),
    );
    const project = "meucomercio";
    return this.db.$transaction(
      async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtext(${project}))`;
        const product = await tx.product.upsert({
          where: { slug: project },
          create: { slug: project, name: "Meu Comércio" },
          update: {},
        });
        const plan = await tx.billingPlan.upsert({
          where: {
            productId_name: { productId: product.id, name: "Profissional" },
          },
          create: {
            productId: product.id,
            name: "Profissional",
            cents: 5990,
            seats: 5,
          },
          update: {},
        });
        for (const s of body.stores) {
          const previous = await tx.subscription.findUnique({
            where: { project_code: { project, code: s.code } },
            select: { setupHash: true },
          });
          const applied =
            previous?.setupHash &&
            createHash("sha256").update(previous.setupHash).digest("hex") ===
              s.applied;
          const values = {
            name: s.name,
            users: s.users,
            synced: new Date(),
            ...(applied ? { setupHash: null } : {}),
          };
          await tx.subscription.upsert({
            where: { project_code: { project, code: s.code } },
            create: { ...values, project, code: s.code, planId: plan.id },
            update: values,
          });
        }
        const rows = await tx.subscription.findMany({
          where: { project },
          include: { plan: true },
        });
        return rows
          .filter((s) => s.synced || s.setupHash)
          .map((s) => ({
            document: s.document,
            code: s.code,
            name: s.name,
            setupHash: s.setupHash,
            monthly: s.plan.cents,
            seats: s.plan.seats,
            plan: s.plan.name,
            due: s.due,
            grace: s.grace,
            blocked: s.manual || s.cancelled,
          }));
      },
      { timeout: 30000 },
    );
  }
}
