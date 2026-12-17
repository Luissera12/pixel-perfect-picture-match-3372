import { useState, type FormEvent } from "react";
import { Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { OWNERS } from "@/lib/funnel-data";
import type { Opportunity, Stage } from "@/lib/funnel";
import { FieldLabel } from "./shared";

export function NewOpportunityDialog({
  open,
  onOpenChange,
  stages,
  funnelId,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stages: Stage[];
  funnelId: string;
  onCreate: (opportunity: Opportunity) => void;
}) {
  const activeStages = stages.filter((stage) => stage.active);
  const [contact, setContact] = useState("");
  const [listing, setListing] = useState("");
  const [owner, setOwner] = useState(OWNERS[0] ?? "");
  const [stageId, setStageId] = useState(activeStages[0]?.id ?? "");
  const [estimatedValue, setEstimatedValue] = useState("25000");
  const [probability, setProbability] = useState("20");

  function submit(event: FormEvent) {
    event.preventDefault();
    const selectedStage = stageId || activeStages[0]?.id;
    if (!contact.trim() || !selectedStage) return;
    onCreate({
      id: `opp-${Date.now()}`,
      contact: contact.trim(),
      owner,
      stageId: selectedStage,
      status: "open",
      contactWindow: "active",
      estimatedValue: Number(estimatedValue) || 0,
      probability: Math.min(100, Math.max(0, Number(probability) || 0)),
      confirmedValue: 0,
      updatedAt: "2026-12-17",
      listing: listing.trim() || "Anúncio não informado",
      funnelId,
      payments: [],
      receipts: [],
      activities: [],
      conversations: [],
      history: [{ id: `created-${Date.now()}`, title: "Oportunidade criada", detail: `Responsável inicial: ${owner}.`, date: "17 dez. 2026 · agora", kind: "system" }],
    });
    setContact("");
    setListing("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border bg-popover sm:max-w-[540px]">
        <DialogHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Plus className="size-5" /></div>
          <DialogTitle className="font-display">Nova oportunidade</DialogTitle>
          <DialogDescription>Registre uma negociação sem confirmar venda ou pagamento.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label htmlFor="new-contact"><FieldLabel>Nome do contato</FieldLabel><Input id="new-contact" required autoFocus value={contact} onChange={(event) => setContact(event.target.value)} placeholder="Ex.: Mariana Oliveira" className="border-input bg-background" /></label>
            <label htmlFor="new-listing"><FieldLabel>Anúncio relacionado</FieldLabel><Input id="new-listing" value={listing} onChange={(event) => setListing(event.target.value)} placeholder="Ex.: Apartamento Jardins" className="border-input bg-background" /></label>
            <label htmlFor="new-owner"><FieldLabel>Responsável</FieldLabel><select id="new-owner" value={owner} onChange={(event) => setOwner(event.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground">{OWNERS.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label htmlFor="new-stage"><FieldLabel>Etapa inicial</FieldLabel><select id="new-stage" required value={stageId || activeStages[0]?.id} onChange={(event) => setStageId(event.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground">{activeStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}</select></label>
            <label htmlFor="new-value"><FieldLabel>Valor estimado (R$)</FieldLabel><Input id="new-value" type="number" min="0" value={estimatedValue} onChange={(event) => setEstimatedValue(event.target.value)} className="border-input bg-background" /></label>
            <label htmlFor="new-probability"><FieldLabel>Probabilidade (%)</FieldLabel><Input id="new-probability" type="number" min="0" max="100" value={probability} onChange={(event) => setProbability(event.target.value)} className="border-input bg-background" /></label>
          </div>
          <p className="rounded-lg bg-info/5 p-3 text-[11px] leading-5 text-muted-foreground">A oportunidade será criada como <strong className="font-medium text-info">aberta</strong>. A confirmação de venda é uma ação separada.</p>
          <DialogFooter><Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button><Button type="submit"><Save />Criar oportunidade</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
