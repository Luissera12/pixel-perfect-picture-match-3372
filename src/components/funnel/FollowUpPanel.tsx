import { AlertCircle, ArrowUpRight, CalendarClock, CheckCircle2 } from "lucide-react";

import { DEMO_TODAY } from "@/lib/funnel-data";
import { formatDate, type Opportunity } from "@/lib/funnel";

export function FollowUpPanel({ opportunities, onOpen }: { opportunities: Opportunity[]; onOpen: (id: string) => void }) {
  const scheduled = opportunities.flatMap((opportunity) =>
    opportunity.activities
      .filter((activity) => activity.status === "scheduled")
      .map((activity) => ({ opportunity, activity })),
  );
  const overdue = scheduled.filter(({ activity }) => activity.dueDate < DEMO_TODAY);
  const dueSoon = scheduled.filter(({ activity }) => activity.dueDate >= DEMO_TODAY && activity.dueDate <= "2026-12-19");

  if (scheduled.length === 0) {
    return (
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-success/15 bg-success/5 p-4 text-xs text-muted-foreground">
        <CheckCircle2 className="size-4 text-success" />
        Nenhuma atividade pendente para as oportunidades exibidas.
      </div>
    );
  }

  return (
    <section className="mt-5 grid gap-3 xl:grid-cols-2" aria-label="Acompanhamento de follow-up">
      <FollowUpGroup title="Atividades atrasadas" items={overdue} tone="overdue" onOpen={onOpen} />
      <FollowUpGroup title="Vencem em breve" items={dueSoon} tone="soon" onOpen={onOpen} />
    </section>
  );
}

type FollowUpItem = { opportunity: Opportunity; activity: Opportunity["activities"][number] };

function FollowUpGroup({ title, items, tone, onOpen }: { title: string; items: FollowUpItem[]; tone: "overdue" | "soon"; onOpen: (id: string) => void }) {
  const Icon = tone === "overdue" ? AlertCircle : CalendarClock;
  return (
    <div className="rounded-xl border bg-surface/65 p-4 shadow-card">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={tone === "overdue" ? "size-4 text-destructive" : "size-4 text-warning"} />
          <h2 className="text-xs font-semibold text-foreground">{title}</h2>
        </div>
        <span className={tone === "overdue" ? "rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-semibold text-destructive" : "rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-semibold text-warning"}>{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className="text-[11px] text-muted-foreground">Nenhuma atividade nesta situação.</p>
      ) : (
        <div className="space-y-1.5">
          {items.slice(0, 2).map(({ opportunity, activity }) => (
            <button key={activity.id} type="button" onClick={() => onOpen(opportunity.id)} className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-secondary/60">
              <span className={tone === "overdue" ? "size-1.5 shrink-0 rounded-full bg-destructive" : "size-1.5 shrink-0 rounded-full bg-warning"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[11px] font-medium text-foreground">{activity.title}</span>
                <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{opportunity.contact} · {formatDate(activity.dueDate)}, {activity.dueTime}</span>
              </span>
              <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
