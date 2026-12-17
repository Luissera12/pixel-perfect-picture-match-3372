import { useState, type DragEvent, type KeyboardEvent } from "react";
import { ChevronDown, GripVertical, Plus, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency, type Opportunity, type Stage } from "@/lib/funnel";
import { cn } from "@/lib/utils";
import { ContactWindowBadge, OwnerAvatar, StatusBadge } from "./shared";

export function KanbanBoard({
  stages,
  opportunities,
  onMove,
  onOpen,
  onCreate,
}: {
  stages: Stage[];
  opportunities: Opportunity[];
  onMove: (opportunityId: string, stageId: string) => void;
  onOpen: (opportunityId: string) => void;
  onCreate: () => void;
}) {
  const [visibleCount, setVisibleCount] = useState<Record<string, number>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragTarget, setDragTarget] = useState<string | null>(null);

  function handleDrop(event: DragEvent<HTMLElement>, stageId: string) {
    event.preventDefault();
    const opportunityId = event.dataTransfer.getData("text/opportunity-id") || draggedId;
    if (opportunityId) onMove(opportunityId, stageId);
    setDraggedId(null);
    setDragTarget(null);
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLElement>, opportunityId: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(opportunityId);
    }
  }

  return (
    <section className="mt-5" aria-labelledby="kanban-title">
      <div className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 id="kanban-title" className="font-display text-sm font-semibold text-foreground">Quadro de oportunidades</h2>
          <p className="mt-1 text-[11px] text-muted-foreground">Arraste os cards entre etapas ou clique para ver os detalhes.</p>
        </div>
        <div className="hidden items-center gap-2 text-[10px] text-muted-foreground sm:flex">
          <span className="size-1.5 rounded-full bg-success" />
          Atualização otimista ativa
        </div>
      </div>

      {opportunities.length === 0 || stages.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed bg-surface/45 p-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Plus className="size-5" /></span>
          <h3 className="mt-4 text-sm font-semibold text-foreground">Nenhuma oportunidade encontrada</h3>
          <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">Ajuste os filtros selecionados ou crie uma nova oportunidade neste funil.</p>
          <Button type="button" className="mt-5" onClick={onCreate}><Plus />Nova oportunidade</Button>
        </div>
      ) : (
        <div className="kanban-scroll -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-4">
          {stages.map((stage) => {
            const stageOpportunities = opportunities.filter((opportunity) => opportunity.stageId === stage.id);
            const limit = visibleCount[stage.id] ?? 3;
            const visibleOpportunities = stageOpportunities.slice(0, limit);
            const stageValue = stageOpportunities.reduce((total, opportunity) => total + opportunity.estimatedValue, 0);
            return (
              <section
                key={stage.id}
                className={cn(
                  `stage-tone-${stage.tone}`,
                  "flex max-h-[720px] w-[286px] shrink-0 snap-start flex-col rounded-xl border bg-surface/60 transition-all sm:w-[300px]",
                  dragTarget === stage.id && draggedId ? "border-primary/60 bg-primary/5 ring-2 ring-primary/15" : "hover:border-input",
                )}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  setDragTarget(stage.id);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragTarget(null);
                }}
                onDrop={(event) => handleDrop(event, stage.id)}
                aria-label={`Etapa ${stage.name}`}
              >
                <header className="border-b px-4 pb-3 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full bg-(--stage-current) shadow-[0_0_12px_var(--stage-current)]" />
                    <h3 className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">{stage.name}</h3>
                    <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">{stageOpportunities.length}</span>
                  </div>
                  <p className="mt-2 pl-4 text-[10px] font-medium text-muted-foreground">{formatCurrency(stageValue)} em oportunidades</p>
                </header>

                <div className="kanban-scroll min-h-40 flex-1 space-y-2.5 overflow-y-auto p-2.5">
                  {visibleOpportunities.map((opportunity, index) => (
                    <article
                      key={opportunity.id}
                      draggable
                      role="button"
                      tabIndex={0}
                      aria-label={`Abrir oportunidade de ${opportunity.contact}`}
                      onClick={() => onOpen(opportunity.id)}
                      onKeyDown={(event) => handleCardKeyDown(event, opportunity.id)}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/opportunity-id", opportunity.id);
                        setDraggedId(opportunity.id);
                      }}
                      onDragEnd={() => { setDraggedId(null); setDragTarget(null); }}
                      className={cn(
                        "group animate-card-enter cursor-grab rounded-lg border bg-card p-3.5 text-left shadow-card outline-hidden transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing",
                        draggedId === opportunity.id && "rotate-1 scale-[0.98] border-primary/50 opacity-45",
                      )}
                      style={{ animationDelay: `${index * 45}ms` }}
                    >
                      <div className="flex items-start gap-2">
                        <OwnerAvatar name={opportunity.contact} className="mt-0.5 size-8 border-input bg-secondary text-[10px] text-foreground" />
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-xs font-semibold text-foreground">{opportunity.contact}</h4>
                          <p className="mt-1 truncate text-[10px] text-muted-foreground">{opportunity.listing}</p>
                        </div>
                        <GripVertical className="size-3.5 shrink-0 text-muted-foreground/40 opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <StatusBadge status={opportunity.status} />
                        <ContactWindowBadge window={opportunity.contactWindow} compact />
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-2 border-t pt-3">
                        <div className="flex min-w-0 items-center gap-1.5 text-[10px] text-muted-foreground">
                          <UserRound className="size-3 shrink-0" />
                          <span className="truncate">{opportunity.owner}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-semibold text-foreground">{formatCurrency(opportunity.estimatedValue)}</p>
                          {opportunity.status === "open" && <p className="mt-0.5 text-[9px] text-primary">{opportunity.probability}% de probabilidade</p>}
                        </div>
                      </div>
                    </article>
                  ))}
                  {stageOpportunities.length === 0 && (
                    <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed px-4 text-center text-[11px] leading-5 text-muted-foreground/70">
                      {draggedId ? "Solte para mover para esta etapa" : "Nenhuma oportunidade nesta etapa"}
                    </div>
                  )}
                </div>
                {stageOpportunities.length > limit && (
                  <div className="border-t p-2">
                    <Button type="button" variant="ghost" size="sm" className="w-full text-[11px] text-muted-foreground" onClick={() => setVisibleCount((current) => ({ ...current, [stage.id]: stageOpportunities.length }))}>
                      Carregar mais {stageOpportunities.length - limit} <ChevronDown />
                    </Button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
