import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  FilterX,
  Menu,
  Plus,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConversationDialog } from "@/components/funnel/ConversationDialog";
import { FollowUpPanel } from "@/components/funnel/FollowUpPanel";
import { FunnelConfigDialog, type FunnelOption } from "@/components/funnel/FunnelConfigDialog";
import { FunnelMetrics } from "@/components/funnel/FunnelMetrics";
import { BrandMark, FunnelSidebar } from "@/components/funnel/FunnelSidebar";
import { KanbanBoard } from "@/components/funnel/KanbanBoard";
import { NewOpportunityDialog } from "@/components/funnel/NewOpportunityDialog";
import { OpportunityDrawer } from "@/components/funnel/OpportunityDrawer";
import { ReceiptsPanel } from "@/components/funnel/ReceiptsPanel";
import { getFunnelSummary, moveOpportunityToStage, type Opportunity } from "@/lib/funnel";
import { initialOpportunities, initialStages, OWNERS } from "@/lib/funnel-data";

const funnelSearchSchema = z.object({
  q: z.string().default("").catch(""),
  stage: z.string().default("all").catch("all"),
  owner: z.string().default("all").catch("all"),
  funnel: z.string().default("main").catch("main"),
  from: z.string().default("2026-12-01").catch("2026-12-01"),
  to: z.string().default("2026-12-31").catch("2026-12-31"),
});

export const Route = createFileRoute("/funil")({
  validateSearch: funnelSearchSchema,
  head: () => ({
    meta: [
      { title: "Funil Comercial | DashGerencial" },
      { name: "description", content: "Acompanhe oportunidades, negociações, vendas confirmadas e recebimentos em um funil comercial claro e interativo." },
      { property: "og:title", content: "Funil Comercial | DashGerencial" },
      { property: "og:description", content: "Gestão comercial organizada com Kanban, follow-ups, indicadores e detalhes completos da oportunidade." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FunnelPage,
});

function FunnelPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [opportunities, setOpportunities] = useState<Opportunity[]>(initialOpportunities);
  const [stages, setStages] = useState(initialStages);
  const [funnels, setFunnels] = useState<FunnelOption[]>([{ id: "main", name: "Funil principal" }]);
  const [defaultFunnel, setDefaultFunnel] = useState("main");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  function updateFilters(patch: Partial<typeof search>) {
    navigate({ to: ".", search: (previous) => ({ ...previous, ...patch }), replace: true });
  }

  const funnelOpportunities = opportunities.filter(
    (opportunity) =>
      opportunity.funnelId === search.funnel &&
      opportunity.updatedAt >= search.from &&
      opportunity.updatedAt <= search.to,
  );
  const normalizedQuery = search.q.trim().toLocaleLowerCase("pt-BR");
  const filteredOpportunities = funnelOpportunities.filter((opportunity) => {
    const matchesQuery = !normalizedQuery || [opportunity.contact, opportunity.listing, opportunity.owner].some((value) => value.toLocaleLowerCase("pt-BR").includes(normalizedQuery));
    const matchesStage = search.stage === "all" || opportunity.stageId === search.stage;
    const matchesOwner = search.owner === "all" || opportunity.owner === search.owner;
    return matchesQuery && matchesStage && matchesOwner;
  });
  const visibleStages = stages.filter((stage) => stage.active && (search.stage === "all" || stage.id === search.stage));
  const summary = getFunnelSummary(funnelOpportunities);
  const outsideWindow = funnelOpportunities.filter((opportunity) => opportunity.status === "open" && opportunity.contactWindow === "expired").length;
  const receipts = funnelOpportunities.flatMap((opportunity) => opportunity.receipts);
  const selectedOpportunity = opportunities.find((opportunity) => opportunity.id === selectedId) ?? null;
  const activeFilterCount = [search.q !== "", search.stage !== "all", search.owner !== "all", search.funnel !== "main"].filter(Boolean).length;

  function moveOpportunity(opportunityId: string, stageId: string) {
    const opportunity = opportunities.find((item) => item.id === opportunityId);
    const stage = stages.find((item) => item.id === stageId);
    if (!opportunity || !stage || opportunity.stageId === stageId) return;
    setOpportunities((current) => current.map((item) => item.id === opportunityId ? moveOpportunityToStage(item, stageId, stage.name) : item));
    toast.success(`${opportunity.contact} movido para ${stage.name}`, {
      description: "Etapa atualizada. A situação comercial e a venda confirmada não foram alteradas.",
    });
  }

  function updateOpportunity(id: string, patch: Partial<Opportunity>) {
    setOpportunities((current) => current.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  function createOpportunity(opportunity: Opportunity) {
    setOpportunities((current) => [opportunity, ...current]);
    toast.success("Oportunidade criada", { description: `${opportunity.contact} entrou no funil como oportunidade aberta.` });
  }

  return (
    <div className="min-h-screen lg:flex">
      <FunnelSidebar />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <BrandMark />
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border bg-surface px-3 py-1.5 text-[10px] text-muted-foreground sm:block">Horizonte Imóveis</span>
            <Button type="button" variant="ghost" size="icon" aria-label="Abrir menu" onClick={() => toast.info("Use a visualização desktop para acessar todos os módulos", { description: "Nesta demonstração, o Funil Comercial permanece disponível no celular." })}><Menu /></Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 lg:px-7 lg:py-7 xl:px-8">
          <div className="mb-5 hidden items-center justify-between lg:flex">
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground"><span>Comercial</span><span>/</span><span className="font-medium text-foreground">Funil comercial</span></div>
            <div className="flex items-center gap-2 rounded-full border bg-surface/70 px-3 py-1.5 text-[10px] text-muted-foreground"><Sparkles className="size-3 text-primary" />Dados demonstrativos</div>
          </div>

          <section className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between" aria-labelledby="page-title">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary"><Building2 className="size-3.5" />Horizonte Imóveis</div>
              <h1 id="page-title" className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[28px]">Funil comercial</h1>
              <p className="mt-2 max-w-xl text-xs leading-5 text-muted-foreground sm:text-[13px]">Acompanhe suas oportunidades, negociações e resultados comerciais.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="grid grid-cols-2 gap-2 rounded-xl border bg-surface/65 p-2">
                <label className="relative">
                  <span className="mb-1 flex items-center gap-1.5 px-1 text-[9px] font-medium uppercase tracking-wider text-muted-foreground"><CalendarDays className="size-3" />Data inicial</span>
                  <input aria-label="Data inicial" type="date" suppressHydrationWarning value={search.from} onChange={(event) => updateFilters({ from: event.target.value })} className="h-8 w-full rounded-md bg-background px-2 text-[11px] text-foreground outline-hidden focus:ring-2 focus:ring-ring" />
                </label>
                <label>
                  <span className="mb-1 flex items-center gap-1.5 px-1 text-[9px] font-medium uppercase tracking-wider text-muted-foreground"><CalendarDays className="size-3" />Data final</span>
                  <input aria-label="Data final" type="date" suppressHydrationWarning value={search.to} onChange={(event) => updateFilters({ to: event.target.value })} className="h-8 w-full rounded-md bg-background px-2 text-[11px] text-foreground outline-hidden focus:ring-2 focus:ring-ring" />
                </label>
              </div>
              <Button type="button" size="lg" onClick={() => setNewOpen(true)} className="h-[58px] rounded-xl px-5 shadow-card"><Plus />Nova oportunidade</Button>
            </div>
          </section>

          <FunnelMetrics summary={summary} outsideWindow={outsideWindow} />
          <ReceiptsPanel receipts={receipts} summary={summary} onOpenConversation={setConversationId} />
          <FollowUpPanel opportunities={funnelOpportunities} onOpen={setSelectedId} />

          <section className="mt-5 rounded-xl border bg-surface/70 p-3 shadow-card" aria-label="Filtros do funil">
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[180px_minmax(220px,1fr)_190px_190px_auto]">
              <FilterSelect label="Funil" value={search.funnel} onChange={(value) => updateFilters({ funnel: value, stage: "all" })}>
                {funnels.map((funnel) => <option key={funnel.id} value={funnel.id}>{funnel.name}</option>)}
              </FilterSelect>
              <label className="relative block">
                <span className="sr-only">Buscar oportunidade ou contato</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={search.q} onChange={(event) => updateFilters({ q: event.target.value })} placeholder="Buscar oportunidade ou contato..." className="h-10 border-input bg-background pl-9 pr-9 text-xs" />
                {search.q && <button type="button" onClick={() => updateFilters({ q: "" })} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Limpar busca"><FilterX className="size-3.5" /></button>}
              </label>
              <FilterSelect label="Etapa" value={search.stage} onChange={(value) => updateFilters({ stage: value })}>
                <option value="all">Todas as etapas</option>
                {stages.filter((stage) => stage.active).map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
              </FilterSelect>
              <FilterSelect label="Responsável" value={search.owner} onChange={(value) => updateFilters({ owner: value })}>
                <option value="all">Todos os responsáveis</option>
                {OWNERS.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
              </FilterSelect>
              <Button type="button" variant="outline" onClick={() => setConfigOpen(true)} className="h-10 border-input bg-background px-4 text-xs"><Settings2 />Configurar</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground"><SlidersHorizontal className="size-3" />{activeFilterCount > 0 ? `${activeFilterCount} filtros ativos` : "Visualizando todo o funil"}</div>
              {search.q && <FilterPill label={`Busca: ${search.q}`} onRemove={() => updateFilters({ q: "" })} />}
              {search.stage !== "all" && <FilterPill label={stages.find((stage) => stage.id === search.stage)?.name ?? "Etapa"} onRemove={() => updateFilters({ stage: "all" })} />}
              {search.owner !== "all" && <FilterPill label={search.owner} onRemove={() => updateFilters({ owner: "all" })} />}
              {search.funnel !== "main" && <FilterPill label={funnels.find((funnel) => funnel.id === search.funnel)?.name ?? "Funil"} onRemove={() => updateFilters({ funnel: "main" })} />}
              {activeFilterCount > 0 && <button type="button" onClick={() => updateFilters({ q: "", stage: "all", owner: "all", funnel: "main" })} className="ml-auto text-[10px] font-medium text-primary hover:underline">Limpar filtros</button>}
              <span className="ml-auto text-[10px] text-muted-foreground">{filteredOpportunities.length} de {funnelOpportunities.length} oportunidades</span>
            </div>
          </section>

          <KanbanBoard stages={visibleStages} opportunities={filteredOpportunities} onMove={moveOpportunity} onOpen={setSelectedId} onCreate={() => setNewOpen(true)} />

          <footer className="mt-4 flex flex-col gap-2 border-t pt-4 text-[10px] leading-4 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>Valores estimados, vendas confirmadas e pagamentos recebidos são apresentados separadamente.</span>
            <span className="flex items-center gap-1.5"><Check className="size-3 text-success" />Permissões de administrador nesta demonstração</span>
          </footer>
        </main>
      </div>

      {selectedOpportunity && <OpportunityDrawer key={selectedOpportunity.id} opportunity={selectedOpportunity} stages={stages} onClose={() => setSelectedId(null)} onUpdate={updateOpportunity} onMove={moveOpportunity} onOpenConversation={setConversationId} />}
      <NewOpportunityDialog open={newOpen} onOpenChange={setNewOpen} stages={stages} funnelId={search.funnel} onCreate={createOpportunity} />
      <FunnelConfigDialog open={configOpen} onOpenChange={setConfigOpen} stages={stages} onStagesChange={setStages} funnels={funnels} onFunnelsChange={setFunnels} defaultFunnel={defaultFunnel} onDefaultFunnelChange={setDefaultFunnel} />
      <ConversationDialog conversationId={conversationId} opportunities={opportunities} onClose={() => setConversationId(null)} />
    </div>
  );
}

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="h-10 w-full appearance-none rounded-md border border-input bg-background px-3 pr-9 text-xs text-foreground outline-hidden transition-colors focus:ring-2 focus:ring-ring">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
    </label>
  );
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return <button type="button" onClick={onRemove} className="inline-flex max-w-52 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-medium text-primary transition-colors hover:bg-primary/15"><span className="truncate">{label}</span><span aria-hidden="true">×</span><span className="sr-only">Remover filtro</span></button>;
}
