"use client";
import { useState, useEffect, FormEvent } from "react";
import { AdminShell } from "@/components/AdminShell";
import { apiFetch, ApiError } from "@/lib/api";
import { Plus, RefreshCw, ChevronRight, Search, X } from "lucide-react";
type Plan = {
  id: string;
  productId: string;
  name: string;
  seats: number;
  cents: number;
  archived: boolean;
};
type Store = {
  id: string;
  project: string;
  code: string;
  issued: boolean;
  pending: boolean;
  ending?: string;
  name: string;
  planId: string;
  users: number;
  revision: number;
  manual: boolean;
  cancelled: boolean;
  due: string | null;
  grace: number;
  synced: string | null;
  receipts: {
    id: string;
    reference: string;
    due: string;
    created: string;
    cents: number;
    actor: string;
    reversedAt: string | null;
    reversedBy: string | null;
    reason: string | null;
  }[];
};
type Data = {
  stores: Store[];
  plans: Plan[];
  projects: { id: string; slug: string; name: string }[];
  today: string;
};
const brl = (n: number) =>
  (n / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const date = (s: string | null) =>
  s ? s.split("-").reverse().join("/") : "Sem vencimento";
const input =
  "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink";
const btn =
  "rounded-lg border border-line px-3 py-2 text-xs font-semibold hover:border-emerald-500 disabled:opacity-40";
const primary =
  "flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50";
const titles: Record<string, string> = {
  create: "Nova loja",
  issue: "Gerar senha inicial",
  recover: "Redefinir senha da loja",
  reverse: "Corrigir última baixa",
  document: "Vincular CPF ou CNPJ",
  plan: "Novo plano",
  edit: "Editar assinatura",
  paid: "Confirmar Pix",
  block: "Bloquear acesso",
  release: "Remover bloqueio manual",
  cancel: "Cancelar assinatura",
  resume: "Reativar assinatura",
  archive: "Alterar disponibilidade do plano",
};
function status(s: Store, today: string) {
  if (s.cancelled) return "Cancelada";
  if (s.manual) return "Bloqueio manual";
  if (!s.due) return "Sem vencimento";
  const late = (Date.parse(today) - Date.parse(s.due)) / 86400000;
  return late > s.grace
    ? "Inadimplente"
    : late > 0
      ? "Em tolerância"
      : late === 0
        ? "Vence hoje"
        : "Ativa";
}
export default function Subscriptions() {
  const [data, set] = useState<Data>(),
    [project, pick] = useState("meucomercio"),
    [tab, view] = useState("Lojas"),
    [q, search] = useState(""),
    [filter, choose] = useState("Todas"),
    [error, err] = useState(""),
    [busy, lock] = useState(false),
    [action, open] = useState(""),
    [current, select] = useState<Store>(),
    [selected, plan] = useState<Plan>(),
    [notice, tell] = useState(""),
    [initial, reveal] = useState("");
  async function load() {
    try {
      set(await apiFetch<Data>("/subscriptions"));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) location.assign("/login");
      else
        err(
          e instanceof ApiError && e.status === 403
            ? "Acesso exclusivo do Super Admin."
            : "Falha ao consultar assinaturas. Atualize o painel.",
        );
    }
  }
  useEffect(() => {
    void load();
  }, []);
  function show(a: string, s?: Store, p?: Plan) {
    select(s);
    plan(p);
    open(a);
    err("");
    tell("");
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const f = Object.fromEntries(new FormData(event.currentTarget));
    lock(true);
    err("");
    try {
      const result = await apiFetch<{ initial?: string }>("/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          ...f,
          action,
          project,
          id: current?.id || selected?.id,
          revision: current?.revision,
          receipt:
            action === "reverse"
              ? current?.receipts.find((r) => !r.reversedAt)?.id
              : undefined,
          due: f.due || null,
          grace: Number(f.grace || 0),
          seats: Number(f.seats || 0),
          cents:
            action === "paid"
              ? price(current!)
              : Math.round(Number(f.price || 0) * 100),
          method: "PIX",
        }),
      });
      open("");
      reveal(result.initial || "");
      tell(
        action === "paid"
          ? "Pix registrado no Financeiro e vencimento atualizado."
          : "Alterações salvas.",
      );
      await load();
    } catch (e) {
      err(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      lock(false);
    }
  }
  const product = data?.projects.find((p) => p.slug === project);
  const stores = data?.stores.filter((s) => s.project === project) || [];
  const plans = data?.plans.filter((p) => p.productId === product?.id) || [];
  const tier = (s: Store) => plans.find((p) => p.id === s.planId);
  const price = (s: Store) => tier(s)?.cents || 0;
  const live = plans.filter((p) => !p.archived);
  const list = stores
    .filter(
      (s) =>
        (filter === "Todas" || status(s, data!.today) === filter) &&
        (s.name + " " + s.code).toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) => (a.due || "z").localeCompare(b.due || "z"));
  const receipts = stores
    .flatMap((s) => s.receipts.map((r) => ({ ...r, store: s.name })))
    .sort((a, b) => b.created.localeCompare(a.created));
  const late = stores.filter(
    (s) => s.due && s.due < data!.today && !s.cancelled,
  );
  return (
    <AdminShell title="Assinaturas" subtitle="Super Admin · Gestão por projeto">
      <div className="mx-auto max-w-7xl space-y-5 p-4 text-ink md:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label className="grid gap-1 text-xs text-muted">
            Projeto
            <select
              className={input}
              value={project}
              onChange={(e) => {
                pick(e.target.value);
                choose("Todas");
                search("");
                tell("");
              }}
            >
              {data?.projects.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              className={btn}
              title="Atualizar"
              onClick={() => {
                err("");
                void load();
              }}
            >
              <RefreshCw size={16} />
            </button>
            <button
              className={btn}
              disabled={!product}
              onClick={() => show("plan")}
            >
              Novo plano
            </button>
            <button
              className={primary}
              disabled={!live.length}
              onClick={() => show("create")}
            >
              <Plus size={16} /> Nova loja
            </button>
          </div>
        </div>
        {project !== "meucomercio" && (
          <p className="text-sm text-amber-500">
            Gestão financeira disponível. Este projeto ainda não sincroniza o
            acesso das lojas.
          </p>
        )}
        {notice && <p className="text-emerald-500">{notice}</p>}
        {!action && error && (
          <p role="alert" className="text-red-500">
            {error}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            ["Lojas", stores.length],
            [
              "Mensalidades contratadas",
              brl(
                stores
                  .filter((s) => s.due && !s.cancelled)
                  .reduce((a, s) => a + price(s), 0),
              ),
            ],
            ["Vencidas", late.length],
            [
              "Pix recebidos no mês",
              brl(
                receipts
                  .filter(
                    (r) =>
                      !r.reversedAt &&
                      new Date(r.created)
                        .toLocaleDateString("sv-SE", {
                          timeZone: "America/Sao_Paulo",
                        })
                        .slice(0, 7) === data?.today.slice(0, 7),
                  )
                  .reduce((n, r) => n + r.cents, 0),
              ),
            ],
          ].map(([l, v]) => (
            <div
              key={l}
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="text-xs text-muted">{l}</div>
              <div className="mt-2 text-xl font-semibold">{v}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-5 border-b border-line">
          {["Lojas", "Planos", "Recebimentos"].map((t) => (
            <button
              key={t}
              onClick={() => view(t)}
              className={
                "border-b-2 py-3 text-sm font-semibold " +
                (tab === t
                  ? "border-emerald-500 text-emerald-500"
                  : "border-transparent text-muted")
              }
            >
              {t}
            </button>
          ))}
        </div>
        {tab === "Lojas" && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Search size={16} />
              <div className="min-w-44 flex-1">
                <input
                  className={input}
                  placeholder="Buscar loja ou código"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
              </div>
              <div>
                <select
                  className={input}
                  value={filter}
                  onChange={(e) => choose(e.target.value)}
                >
                  {[
                    "Todas",
                    "Ativa",
                    "Vence hoje",
                    "Em tolerância",
                    "Inadimplente",
                    "Bloqueio manual",
                    "Cancelada",
                    "Sem vencimento",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            {!list.length && (
              <p className="text-muted">
                {!live.length
                  ? "Cadastre um plano para começar."
                  : "Nenhuma loja encontrada."}
              </p>
            )}
            {list.map((s) => (
              <article
                key={s.id}
                className="space-y-4 rounded-xl border border-line bg-surface p-5"
              >
                <div className="grid gap-4 text-sm md:grid-cols-4">
                  <div>
                    <b>{s.name}</b>
                    <p className="font-mono text-xs text-muted">
                      {project === "meucomercio"
                        ? s.ending
                          ? "Documento •••• " + s.ending
                          : "Documento pendente"
                        : s.code}
                    </p>
                  </div>
                  <div>
                    {tier(s)?.name} · {brl(price(s))}
                    <p className="text-xs text-muted">
                      {s.users} de {tier(s)?.seats} usuários
                    </p>
                  </div>
                  <div>
                    {date(s.due)}
                    <p className="text-xs text-muted">
                      {s.grace} dias de tolerância
                    </p>
                  </div>
                  <div>
                    <b
                      className={
                        ["Ativa", "Sem vencimento"].includes(
                          status(s, data!.today),
                        )
                          ? "text-emerald-500"
                          : "text-amber-500"
                      }
                    >
                      {status(s, data!.today)}
                    </b>
                    {s.due &&
                      !s.cancelled &&
                      s.due >= data!.today &&
                      Date.parse(s.due) - Date.parse(data!.today) <=
                        604800000 && (
                        <p className="text-amber-500">Vence em até 7 dias</p>
                      )}
                    {s.pending && (
                      <p className="text-amber-500">
                        Senha aguardando confirmação
                      </p>
                    )}
                    {s.synced && Date.now() - Date.parse(s.synced) > 300000 && (
                      <p className="text-red-500">
                        Sem sincronização há mais de 5 minutos
                      </p>
                    )}
                    <p className="text-xs text-muted">
                      {s.synced
                        ? "Sincronizada em " +
                          new Date(s.synced).toLocaleString("pt-BR")
                        : s.issued
                          ? "Aguardando sincronização"
                          : "Gere a senha inicial"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    ...(project === "meucomercio" && !s.ending
                      ? ["document"]
                      : []),
                    ...(project === "meucomercio" &&
                    s.ending &&
                    !s.issued &&
                    !s.cancelled
                      ? ["issue"]
                      : []),
                    ...(s.due && !s.cancelled ? ["paid"] : []),
                    ...(s.receipts.some((r) => !r.reversedAt)
                      ? ["reverse"]
                      : []),
                    ...(project === "meucomercio" &&
                    s.issued &&
                    s.ending &&
                    !s.cancelled
                      ? ["recover"]
                      : []),
                    "edit",
                    s.manual ? "release" : "block",
                    s.cancelled ? "resume" : "cancel",
                  ].map((a) => (
                    <button
                      key={a}
                      className={a === "paid" ? primary : btn}
                      onClick={() => show(a, s)}
                    >
                      {titles[a]}
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </>
        )}
        {tab === "Planos" &&
          plans.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-5"
            >
              <div>
                <b>{p.name}</b> · {brl(p.cents)} / mês · {p.seats} vagas
                <p className="text-xs text-muted">
                  {stores.filter((s) => s.planId === p.id).length} lojas
                  vinculadas
                </p>
              </div>
              <button
                className={btn}
                onClick={() => show("archive", undefined, p)}
              >
                {p.archived ? "Reativar" : "Arquivar"}
              </button>
            </div>
          ))}
        {tab === "Recebimentos" &&
          (!receipts.length ? (
            <p>Nenhum recebimento registrado.</p>
          ) : (
            receipts.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap justify-between gap-3 border-b border-line py-3 text-sm"
              >
                <div>
                  <b>{r.store}</b> · vencimento {date(r.due)}
                  <p className="break-all text-xs text-muted">
                    {r.reference} · {r.actor}
                  </p>
                </div>
                <div>
                  {r.reversedAt && (
                    <p className="text-amber-500">
                      Corrigida por {r.reversedBy} · {r.reason}
                    </p>
                  )}
                  {brl(r.cents)} ·{" "}
                  {new Date(r.created).toLocaleDateString("pt-BR")}
                </div>
              </div>
            ))
          ))}
        {action && (
          <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-black/60 p-4">
            <form
              className="my-auto w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-6 text-sm"
              onSubmit={submit}
            >
              <div className="flex justify-between">
                <h2 className="text-lg font-semibold">{titles[action]}</h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    open("");
                    err("");
                  }}
                  aria-label="Fechar"
                >
                  <X size={20} />
                </button>
              </div>
              <p className="text-muted">
                {product?.name} · {current?.name || selected?.name}
              </p>
              {["create", "plan"].includes(action) && (
                <label className="block">
                  Nome
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    name="name"
                    className={input}
                  />
                </label>
              )}
              {action === "plan" && (
                <>
                  <label className="block">
                    Mensalidade (R$)
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      name="price"
                      defaultValue="59.90"
                      className={input}
                    />
                  </label>
                  <label className="block">
                    Usuários ativos
                    <input
                      required
                      type="number"
                      min={1}
                      name="seats"
                      defaultValue={5}
                      className={input}
                    />
                  </label>
                </>
              )}
              {action === "recover" && (
                <>
                  <p>
                    Confirme a identidade do contratante antes da troca. Após
                    sincronizar, a loja encerrará as sessões existentes. As
                    senhas pessoais serão mantidas.
                  </p>
                  <label className="block">
                    Últimos 4 caracteres do CPF ou CNPJ
                    <input
                      className={input}
                      name="confirm"
                      minLength={4}
                      maxLength={4}
                      required
                    />
                  </label>
                </>
              )}
              {action === "reverse" && (
                <p>
                  Corrigir a baixa{" "}
                  {current?.receipts.find((r) => !r.reversedAt)?.reference} cria
                  um lançamento inverso e restaura o vencimento anterior. Pode
                  bloquear a loja. Nenhum Pix é enviado.
                </p>
              )}
              {["reverse", "recover"].includes(action) && (
                <label className="block">
                  Motivo para a auditoria
                  <input
                    required
                    minLength={8}
                    maxLength={200}
                    name="reason"
                    className={input}
                  />
                </label>
              )}
              {action === "issue" && (
                <p>
                  Guarde a senha assim que aparecer. Ela será exibida uma única
                  vez. O contratante deve criar o administrador antes de
                  compartilhar a senha com a equipe.
                </p>
              )}
              {project === "meucomercio" &&
                ["document", "create"].includes(action) && (
                  <label className="block">
                    CPF ou CNPJ do contratante
                    <input
                      name="document"
                      required
                      maxLength={20}
                      autoComplete="off"
                      className={input}
                    />
                    <small>Será o código usado para abrir a loja.</small>
                  </label>
                )}
              {action === "create" && project !== "meucomercio" && (
                <>
                  <label className="block">
                    Código de acesso
                    <input
                      name="code"
                      pattern="[a-z0-9\\-]{3,40}"
                      required
                      className={input}
                    />
                  </label>
                </>
              )}
              {["create", "edit"].includes(action) && (
                <>
                  <label className="block">
                    Plano
                    <select
                      name="planId"
                      defaultValue={current?.planId || ""}
                      required
                      className={input}
                    >
                      <option value="">Escolha um plano</option>
                      {live.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} · {brl(p.cents)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    Próximo vencimento
                    <input
                      name="due"
                      type="date"
                      defaultValue={current?.due || ""}
                      className={input}
                    />
                  </label>
                  <label className="block">
                    Dias de tolerância
                    <input
                      required
                      type="number"
                      min={0}
                      max={90}
                      name="grace"
                      defaultValue={current?.grace || 0}
                      className={input}
                    />
                  </label>
                  <p className="text-xs text-muted">
                    Sem data, não há bloqueio automático. Com data, o acesso é
                    suspenso após o último dia da tolerância, no horário de
                    Brasília.
                  </p>
                </>
              )}
              {action === "paid" && current && (
                <>
                  <p>
                    Mensalidade de <b>{brl(price(current))}</b> com vencimento
                    em {date(current.due)}. Confirme somente após conferir o
                    crédito. A baixa lança a receita e avança um mês.
                  </p>
                  <label className="block">
                    Identificador da transação Pix
                    <input
                      required
                      minLength={2}
                      name="reference"
                      className={input}
                    />
                  </label>
                </>
              )}
              {action === "archive" && (
                <p>
                  Arquivar remove o plano das novas contratações e mantém os
                  contratos existentes.
                </p>
              )}
              {["cancel", "block"].includes(action) && (
                <p className="text-amber-500">
                  A loja perderá acesso na próxima sincronização. Os dados serão
                  preservados.
                </p>
              )}
              {["resume", "release"].includes(action) && (
                <p>
                  As demais restrições de acesso e o vencimento continuam
                  valendo.
                </p>
              )}
              {error && (
                <p role="alert" className="text-red-500">
                  {error}
                </p>
              )}
              <button disabled={busy} className={primary + " w-full"}>
                {busy ? "Salvando…" : "Confirmar"}
                <ChevronRight size={16} />
              </button>
            </form>
          </div>
        )}
      </div>
      {initial && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-surface p-6 text-ink">
            <b>Nova senha da loja</b>
            <p className="my-4 text-sm">
              Copie agora e entregue apenas ao contratante. A loja estará
              disponível após a sincronização.
            </p>
            <code className="select-all text-lg">{initial}</code>
            <button className={primary + " mt-4"} onClick={() => reveal("")}>
              Já guardei a senha
            </button>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
