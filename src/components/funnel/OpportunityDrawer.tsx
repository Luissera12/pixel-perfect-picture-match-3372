import { useState, type FormEvent } from "react";
import {
  Activity as ActivityIcon,
  ArrowRight,
  BadgeDollarSign,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  FileText,
  History,
  Link2,
  MessageSquareText,
  Pencil,
  Plus,
  ReceiptText,
  RotateCcw,
  Save,
  Trash2,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OWNERS } from "@/lib/funnel-data";
import {
  formatCurrency,
  formatDate,
  type Activity,
  type CommercialStatus,
  type Opportunity,
  type Stage,
} from "@/lib/funnel";
import { cn } from "@/lib/utils";
import { ContactWindowBadge, FieldLabel, OwnerAvatar, StatusBadge } from "./shared";

export function OpportunityDrawer({
  opportunity,
  stages,
  onClose,
  onUpdate,
  onMove,
  onOpenConversation,
}: {
  opportunity: Opportunity;
  stages: Stage[];
  onClose: () => void;
  onUpdate: (id: string, patch: Partial<Opportunity>) => void;
  onMove: (id: string, stageId: string) => void;
  onOpenConversation: (conversationId: string) => void;
}) {
  const [estimatedValue, setEstimatedValue] = useState(String(opportunity.estimatedValue));
  const [probability, setProbability] = useState(String(opportunity.probability));
  const [editingActivity, setEditingActivity] = useState<Activity | "new" | null>(null);

  const received = opportunity.payments.reduce((total, payment) => total + payment.amount, 0);
  const numericValue = Number(estimatedValue) || 0;
  const numericProbability = Math.min(100, Math.max(0, Number(probability) || 0));

  function saveNegotiation(event: FormEvent) {
    event.preventDefault();
    onUpdate(opportunity.id, {
      estimatedValue: numericValue,
      probability: numericProbability,
      history: [
        {
          id: `neg-${opportunity.id}-${opportunity.history.length + 1}`,
          title: "Negociação atualizada",
          detail: `Estimativa ${formatCurrency(numericValue)} · probabilidade ${numericProbability}%.`,
          date: "17 dez. 2026 · agora",
          kind: "system",
        },
        ...opportunity.history,
      ],
    });
    toast.success("Estimativa atualizada", { description: "O pipeline e o valor ponderado foram recalculados." });
  }

  function changeStatus(status: CommercialStatus) {
    const title = status === "won" ? "Venda confirmada" : status === "lost" ? "Oportunidade perdida" : "Oportunidade reaberta";
    onUpdate(opportunity.id, {
      status,
      probability: status === "won" ? 100 : status === "lost" ? 0 : opportunity.probability,
      confirmedValue: status === "won" ? opportunity.confirmedValue || opportunity.estimatedValue : opportunity.confirmedValue,
      history: [
        {
          id: `status-${opportunity.id}-${opportunity.history.length + 1}`,
          title,
          detail: status === "won" ? "Confirmação comercial registrada. Pagamentos continuam separados." : "Situação comercial atualizada pelo responsável.",
          date: "17 dez. 2026 · agora",
          kind: "status",
        },
        ...opportunity.history,
      ],
    });
    toast.success(title, { description: status === "won" ? "A confirmação não altera os pagamentos recebidos." : "A situação comercial foi atualizada." });
  }

  function saveActivity(data: Pick<Activity, "title" | "dueDate" | "dueTime" | "type">) {
    if (editingActivity === "new") {
      const activity: Activity = {
        ...data,
        id: `act-${opportunity.id}-${opportunity.activities.length + 1}`,
        status: "scheduled",
      };
      onUpdate(opportunity.id, { activities: [...opportunity.activities, activity] });
      toast.success("Atividade criada", { description: `${data.title} · ${formatDate(data.dueDate)}` });
    } else if (editingActivity) {
      onUpdate(opportunity.id, {
        activities: opportunity.activities.map((activity) =>
          activity.id === editingActivity.id ? { ...activity, ...data } : activity,
        ),
      });
      toast.success("Atividade atualizada");
    }
    setEditingActivity(null);
  }

  function setActivityStatus(activityId: string, status: Activity["status"]) {
    onUpdate(opportunity.id, {
      activities: opportunity.activities.map((activity) =>
        activity.id === activityId ? { ...activity, status } : activity,
      ),
    });
    toast.success(status === "completed" ? "Atividade concluída" : status === "cancelled" ? "Atividade cancelada" : "Atividade reaberta");
  }

  function linkConversation() {
    const id = `linked-${opportunity.id}-${opportunity.conversations.length + 1}`;
    onUpdate(opportunity.id, {
      conversations: [
        ...opportunity.conversations,
        { id, channel: "WhatsApp", lastMessage: "Conversa vinculada nesta demonstração.", updatedAt: "Agora" },
      ],
    });
    toast.success("Conversa vinculada", { description: "O vínculo foi adicionado ao histórico da oportunidade." });
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full gap-0 border-l bg-background p-0 sm:max-w-[680px]" aria-describedby="opportunity-description">
        <SheetHeader className="border-b px-5 py-5 pr-12 sm:px-6">
          <div className="flex items-start gap-3">
            <OwnerAvatar name={opportunity.contact} className="size-11 border-primary/25 bg-primary/10 text-xs" />
            <div className="min-w-0 flex-1">
              <SheetTitle className="font-display text-lg">{opportunity.contact}</SheetTitle>
              <SheetDescription id="opportunity-description" className="mt-1 text-xs">{opportunity.listing}</SheetDescription>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={opportunity.status} />
                <ContactWindowBadge window={opportunity.contactWindow} />
              </div>
            </div>
          </div>
        </SheetHeader>

        <Tabs defaultValue="overview" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b px-4 py-3 sm:px-6">
            <TabsList className="grid h-10 w-full grid-cols-4 bg-secondary/70">
              <TabsTrigger value="overview" className="gap-1.5 text-[11px] data-[state=active]:bg-surface-raised sm:text-xs"><CircleDollarSign className="hidden size-3.5 sm:block" />Visão geral</TabsTrigger>
              <TabsTrigger value="activities" className="gap-1.5 text-[11px] data-[state=active]:bg-surface-raised sm:text-xs"><ActivityIcon className="hidden size-3.5 sm:block" />Atividades</TabsTrigger>
              <TabsTrigger value="history" className="gap-1.5 text-[11px] data-[state=active]:bg-surface-raised sm:text-xs"><History className="hidden size-3.5 sm:block" />Histórico</TabsTrigger>
              <TabsTrigger value="conversations" className="gap-1.5 text-[11px] data-[state=active]:bg-surface-raised sm:text-xs"><MessageSquareText className="hidden size-3.5 sm:block" />Conversas</TabsTrigger>
            </TabsList>
          </div>

          <div className="kanban-scroll min-h-0 flex-1 overflow-y-auto">
            <TabsContent value="overview" className="mt-0 space-y-5 p-5 sm:p-6">
              <section>
                <SectionHeading icon={UserRound} title="Visão geral" />
                <div className="grid gap-4 rounded-xl border bg-surface/60 p-4 sm:grid-cols-2">
                  <label className="text-xs">
                    <FieldLabel>Responsável</FieldLabel>
                    <select
                      value={opportunity.owner}
                      onChange={(event) => {
                        onUpdate(opportunity.id, {
                          owner: event.target.value,
                          history: [{ id: `owner-${opportunity.id}-${opportunity.history.length + 1}`, title: "Responsável alterado", detail: `Oportunidade atribuída para ${event.target.value}.`, date: "17 dez. 2026 · agora", kind: "owner" }, ...opportunity.history],
                        });
                        toast.success("Responsável atualizado");
                      }}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground outline-hidden focus:ring-2 focus:ring-ring"
                      aria-label="Responsável pela oportunidade"
                    >
                      {OWNERS.map((owner) => <option key={owner}>{owner}</option>)}
                    </select>
                  </label>
                  <label className="text-xs">
                    <FieldLabel>Etapa atual</FieldLabel>
                    <select
                      value={opportunity.stageId}
                      onChange={(event) => onMove(opportunity.id, event.target.value)}
                      className="h-10 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground outline-hidden focus:ring-2 focus:ring-ring"
                      aria-label="Etapa atual"
                    >
                      {stages.filter((stage) => stage.active).map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
                    </select>
                  </label>
                  <div className="sm:col-span-2">
                    <FieldLabel>Situação comercial</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {opportunity.status !== "won" && <Button type="button" size="sm" variant="outline" onClick={() => changeStatus("won")} className="border-success/20 bg-success/5 text-success hover:bg-success/10 hover:text-success"><CheckCircle2 />Confirmar venda</Button>}
                      {opportunity.status !== "lost" && <Button type="button" size="sm" variant="outline" onClick={() => changeStatus("lost")} className="border-destructive/20 bg-destructive/5 text-destructive hover:bg-destructive/10 hover:text-destructive"><X />Marcar como perdida</Button>}
                      {opportunity.status !== "open" && <Button type="button" size="sm" variant="outline" onClick={() => changeStatus("open")}><RotateCcw />Reabrir oportunidade</Button>}
                    </div>
                  </div>
                </div>
              </section>

              <section>
                <SectionHeading icon={WalletCards} title="Negociação" />
                <form onSubmit={saveNegotiation} className="rounded-xl border bg-surface/60 p-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label htmlFor={`estimated-${opportunity.id}`}><FieldLabel>Valor estimado (R$)</FieldLabel><Input id={`estimated-${opportunity.id}`} type="number" min="0" step="100" value={estimatedValue} onChange={(event) => setEstimatedValue(event.target.value)} className="border-input bg-background" /></label>
                    <label htmlFor={`probability-${opportunity.id}`}><FieldLabel>Probabilidade informada (%)</FieldLabel><Input id={`probability-${opportunity.id}`} type="number" min="0" max="100" value={probability} onChange={(event) => setProbability(event.target.value)} className="border-input bg-background" /></label>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-primary/5 px-3 py-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Valor ponderado</p>
                      <p className="mt-1 text-sm font-semibold text-primary">{formatCurrency(numericValue * numericProbability / 100)}</p>
                    </div>
                    <Button type="submit" size="sm"><Save />Salvar estimativa</Button>
                  </div>
                </form>
              </section>

              <section>
                <SectionHeading icon={BadgeDollarSign} title="Situação financeira" />
                <div className="grid grid-cols-3 overflow-hidden rounded-xl border bg-surface/60">
                  <FinancialValue label="Venda confirmada" value={opportunity.confirmedValue} tone="success" />
                  <FinancialValue label="Pagamentos" value={received} tone="primary" />
                  <FinancialValue label="Comprovantes" value={opportunity.receipts.length} tone="info" isCount />
                </div>
                <div className="mt-3 space-y-2">
                  {opportunity.payments.map((payment) => (
                    <div key={payment.id} className="flex items-center gap-3 rounded-lg border bg-surface/45 p-3">
                      <CheckCircle2 className="size-4 shrink-0 text-success" />
                      <div className="min-w-0 flex-1"><p className="text-xs font-medium text-foreground">{formatCurrency(payment.amount)}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{payment.method} · {formatDate(payment.date)}</p></div>
                      <span className="text-[10px] font-medium text-success">Recebido</span>
                    </div>
                  ))}
                  {opportunity.receipts.map((receipt) => (
                    <div key={receipt.id} className="flex items-center gap-3 rounded-lg border bg-surface/45 p-3">
                      <ReceiptText className="size-4 shrink-0 text-primary" />
                      <div className="min-w-0 flex-1"><p className="text-xs font-medium text-foreground">{formatCurrency(receipt.amount)}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{receipt.fileType} · {receipt.origin === "ai" ? "Leitura da IA" : "Enviado pelo vendedor"}</p></div>
                      <span className="text-[10px] text-muted-foreground">{formatDate(receipt.date)}</span>
                    </div>
                  ))}
                  {opportunity.payments.length === 0 && opportunity.receipts.length === 0 && <p className="rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">Nenhum registro financeiro nesta oportunidade.</p>}
                </div>
              </section>
            </TabsContent>

            <TabsContent value="activities" className="mt-0 p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div><h3 className="text-sm font-semibold text-foreground">Atividades e follow-up</h3><p className="mt-1 text-[11px] text-muted-foreground">Organize os próximos passos da negociação.</p></div>
                <Button type="button" size="sm" onClick={() => setEditingActivity("new")}><Plus />Nova atividade</Button>
              </div>
              {editingActivity && (
                <ActivityForm
                  key={editingActivity === "new" ? "new" : editingActivity.id}
                  initial={editingActivity === "new" ? null : editingActivity}
                  onSave={saveActivity}
                  onCancel={() => setEditingActivity(null)}
                />
              )}
              <div className="space-y-2.5">
                {opportunity.activities.map((activity) => (
                  <article key={activity.id} className="rounded-xl border bg-surface/60 p-4">
                    <div className="flex items-start gap-3">
                      <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", activity.status === "completed" ? "bg-success/10 text-success" : activity.status === "cancelled" ? "bg-muted text-muted-foreground" : "bg-warning/10 text-warning")}><CalendarDays className="size-4" /></span>
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs font-semibold text-foreground", activity.status !== "scheduled" && "line-through opacity-65")}>{activity.title}</p>
                        <p className="mt-1.5 text-[11px] text-muted-foreground">{activity.type} · {formatDate(activity.dueDate)} às {activity.dueTime}</p>
                        <span className={cn("mt-2 inline-block rounded-full px-2 py-0.5 text-[9px] font-medium", activity.status === "scheduled" ? "bg-warning/10 text-warning" : activity.status === "completed" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>{activity.status === "scheduled" ? "Programada" : activity.status === "completed" ? "Concluída" : "Cancelada"}</span>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        {activity.status === "scheduled" && <>
                          <Button type="button" variant="ghost" size="icon" className="size-8 text-success" onClick={() => setActivityStatus(activity.id, "completed")} aria-label={`Concluir ${activity.title}`}><Check /></Button>
                          <Button type="button" variant="ghost" size="icon" className="size-8" onClick={() => setEditingActivity(activity)} aria-label={`Editar ${activity.title}`}><Pencil /></Button>
                          <Button type="button" variant="ghost" size="icon" className="size-8 text-destructive" onClick={() => setActivityStatus(activity.id, "cancelled")} aria-label={`Cancelar ${activity.title}`}><Trash2 /></Button>
                        </>}
                        {activity.status !== "scheduled" && <Button type="button" variant="ghost" size="icon" className="size-8" onClick={() => setActivityStatus(activity.id, "scheduled")} aria-label={`Reabrir ${activity.title}`}><RotateCcw /></Button>}
                      </div>
                    </div>
                  </article>
                ))}
                {opportunity.activities.length === 0 && !editingActivity && <div className="rounded-xl border border-dashed p-10 text-center"><Clock3 className="mx-auto size-5 text-muted-foreground" /><p className="mt-3 text-xs text-muted-foreground">Nenhuma atividade registrada.</p></div>}
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-0 p-5 sm:p-6">
              <h3 className="text-sm font-semibold text-foreground">Histórico da oportunidade</h3>
              <p className="mt-1 text-[11px] text-muted-foreground">Mudanças comerciais, etapas, responsáveis e registros vinculados.</p>
              <div className="relative mt-6 space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-border">
                {opportunity.history.map((event) => (
                  <div key={event.id} className="relative flex gap-4">
                    <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border bg-surface-raised text-primary">{event.kind === "status" ? <CheckCircle2 className="size-3.5" /> : event.kind === "stage" ? <ArrowRight className="size-3.5" /> : event.kind === "owner" ? <UserRound className="size-3.5" /> : <FileText className="size-3.5" />}</span>
                    <div className="min-w-0 flex-1 rounded-lg border bg-surface/45 p-3.5"><p className="text-xs font-semibold text-foreground">{event.title}</p><p className="mt-1 text-[11px] leading-5 text-muted-foreground">{event.detail}</p><p className="mt-2 text-[10px] text-muted-foreground/70">{event.date}</p></div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="conversations" className="mt-0 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div><h3 className="text-sm font-semibold text-foreground">Conversas relacionadas</h3><p className="mt-1 text-[11px] text-muted-foreground">Acesse o atendimento sem perder o contexto comercial.</p></div>
                <Button type="button" variant="outline" size="sm" onClick={linkConversation}><Link2 />Vincular</Button>
              </div>
              <div className="mt-5 space-y-3">
                {opportunity.conversations.map((conversation) => (
                  <button key={conversation.id} type="button" onClick={() => onOpenConversation(conversation.id)} className="group w-full rounded-xl border bg-surface/60 p-4 text-left transition-colors hover:border-primary/30 hover:bg-surface-raised">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/10 text-success"><MessageSquareText className="size-4" /></span>
                      <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-foreground">{conversation.channel}</p><p className="mt-1 truncate text-[11px] text-muted-foreground">{conversation.lastMessage}</p></div>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <p className="mt-3 border-t pt-3 text-[10px] text-muted-foreground">{conversation.updatedAt} · Abrir no Monitor</p>
                  </button>
                ))}
                {opportunity.conversations.length === 0 && <div className="rounded-xl border border-dashed p-10 text-center"><MessageSquareText className="mx-auto size-5 text-muted-foreground" /><p className="mt-3 text-xs text-muted-foreground">Nenhuma conversa vinculada.</p></div>}
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

function SectionHeading({ icon: Icon, title }: { icon: typeof UserRound; title: string }) {
  return <div className="mb-3 flex items-center gap-2"><Icon className="size-4 text-primary" /><h3 className="text-xs font-semibold text-foreground">{title}</h3></div>;
}

function FinancialValue({ label, value, tone, isCount = false }: { label: string; value: number; tone: "success" | "primary" | "info"; isCount?: boolean }) {
  return <div className="border-r p-3 last:border-0 sm:p-4"><p className="text-[9px] uppercase tracking-wide text-muted-foreground sm:text-[10px]">{label}</p><p className={cn("mt-2 truncate text-xs font-semibold sm:text-sm", tone === "success" && "text-success", tone === "primary" && "text-primary", tone === "info" && "text-info")}>{isCount ? `${value} arquivos` : formatCurrency(value)}</p></div>;
}

function ActivityForm({ initial, onSave, onCancel }: { initial: Activity | null; onSave: (data: Pick<Activity, "title" | "dueDate" | "dueTime" | "type">) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "2026-12-18");
  const [dueTime, setDueTime] = useState(initial?.dueTime ?? "10:00");
  const [type, setType] = useState(initial?.type ?? "Ligação");

  return (
    <form className="mb-5 animate-card-enter rounded-xl border border-primary/25 bg-primary/5 p-4" onSubmit={(event) => { event.preventDefault(); if (title.trim()) onSave({ title: title.trim(), dueDate, dueTime, type }); }}>
      <h4 className="mb-4 text-xs font-semibold text-foreground">{initial ? "Editar atividade" : "Nova atividade"}</h4>
      <label htmlFor="activity-title"><FieldLabel>Descrição</FieldLabel><Input id="activity-title" required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ex.: Retornar contato" className="border-input bg-background" /></label>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label htmlFor="activity-type"><FieldLabel>Tipo</FieldLabel><select id="activity-type" value={type} onChange={(event) => setType(event.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground"><option>Ligação</option><option>Mensagem</option><option>Reunião</option><option>Tarefa</option></select></label>
        <label htmlFor="activity-date"><FieldLabel>Data</FieldLabel><Input id="activity-date" type="date" required value={dueDate} onChange={(event) => setDueDate(event.target.value)} className="border-input bg-background" /></label>
        <label htmlFor="activity-time"><FieldLabel>Horário</FieldLabel><Input id="activity-time" type="time" required value={dueTime} onChange={(event) => setDueTime(event.target.value)} className="border-input bg-background" /></label>
      </div>
      <div className="mt-4 flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancelar</Button><Button type="submit" size="sm"><Save />Salvar atividade</Button></div>
    </form>
  );
}
