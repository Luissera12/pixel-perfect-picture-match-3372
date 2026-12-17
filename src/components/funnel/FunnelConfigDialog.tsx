import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Check, Layers3, Plus, RotateCcw, Settings2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { initialStages } from "@/lib/funnel-data";
import type { Stage } from "@/lib/funnel";
import { cn } from "@/lib/utils";
import { FieldLabel } from "./shared";

export interface FunnelOption { id: string; name: string }

export function FunnelConfigDialog({
  open,
  onOpenChange,
  stages,
  onStagesChange,
  funnels,
  onFunnelsChange,
  defaultFunnel,
  onDefaultFunnelChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stages: Stage[];
  onStagesChange: (stages: Stage[]) => void;
  funnels: FunnelOption[];
  onFunnelsChange: (funnels: FunnelOption[]) => void;
  defaultFunnel: string;
  onDefaultFunnelChange: (id: string) => void;
}) {
  const [stageName, setStageName] = useState("");
  const [funnelName, setFunnelName] = useState("");

  function addStage(event: FormEvent) {
    event.preventDefault();
    if (!stageName.trim()) return;
    onStagesChange([...stages, { id: `stage-${Date.now()}`, name: stageName.trim(), tone: "violet", active: true }]);
    setStageName("");
    toast.success("Etapa criada", { description: "A nova etapa já está disponível no Kanban." });
  }

  function moveStage(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    const current = stages[index];
    const target = stages[nextIndex];
    if (!current || !target) return;
    const next = [...stages];
    next[index] = target;
    next[nextIndex] = current;
    onStagesChange(next);
  }

  function addFunnel(event: FormEvent) {
    event.preventDefault();
    if (!funnelName.trim()) return;
    onFunnelsChange([...funnels, { id: `funnel-${Date.now()}`, name: funnelName.trim() }]);
    setFunnelName("");
    toast.success("Funil criado", { description: "Selecione o funil na barra de filtros para usá-lo." });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col overflow-hidden border bg-popover p-0 sm:max-w-[680px]">
        <DialogHeader className="border-b px-6 py-5 pr-12">
          <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Settings2 className="size-5" /></div>
          <DialogTitle className="font-display">Configurar funil</DialogTitle>
          <DialogDescription>Organize funis e etapas sem alterar as regras comerciais.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="stages" className="flex min-h-0 flex-1 flex-col">
          <div className="border-b px-6 py-3"><TabsList className="grid w-full grid-cols-2 bg-secondary"><TabsTrigger value="stages" className="data-[state=active]:bg-surface-raised"><Layers3 />Etapas</TabsTrigger><TabsTrigger value="funnels" className="data-[state=active]:bg-surface-raised"><Settings2 />Funis</TabsTrigger></TabsList></div>
          <div className="kanban-scroll min-h-0 flex-1 overflow-y-auto p-6">
            <TabsContent value="stages" className="mt-0">
              <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-xs font-semibold text-foreground">Ordem das etapas</h3><p className="mt-1 text-[11px] text-muted-foreground">Ative, desative ou reordene as colunas do Kanban.</p></div><Button type="button" variant="outline" size="sm" onClick={() => { onStagesChange(initialStages.map((stage) => ({ ...stage }))); toast.success("Modelo inicial aplicado"); }}><RotateCcw />Aplicar modelo inicial</Button></div>
              <div className="space-y-2">
                {stages.map((stage, index) => (
                  <div key={stage.id} className={cn(`stage-tone-${stage.tone}`, "flex items-center gap-3 rounded-xl border bg-surface/60 p-3", !stage.active && "opacity-55")}>
                    <span className="size-2 shrink-0 rounded-full bg-(--stage-current)" />
                    <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-foreground">{stage.name}</p><p className="mt-0.5 text-[10px] text-muted-foreground">Posição {index + 1} · {stage.active ? "Ativa" : "Inativa"}</p></div>
                    <div className="flex items-center gap-0.5"><Button type="button" variant="ghost" size="icon" className="size-8" disabled={index === 0} onClick={() => moveStage(index, -1)} aria-label={`Mover ${stage.name} para cima`}><ArrowUp /></Button><Button type="button" variant="ghost" size="icon" className="size-8" disabled={index === stages.length - 1} onClick={() => moveStage(index, 1)} aria-label={`Mover ${stage.name} para baixo`}><ArrowDown /></Button></div>
                    <Switch checked={stage.active} onCheckedChange={(active) => onStagesChange(stages.map((item) => item.id === stage.id ? { ...item, active } : item))} aria-label={`${stage.active ? "Desativar" : "Ativar"} etapa ${stage.name}`} />
                  </div>
                ))}
              </div>
              <form onSubmit={addStage} className="mt-5 rounded-xl border border-dashed bg-primary/5 p-4"><FieldLabel>Nova etapa</FieldLabel><div className="flex gap-2"><Input required value={stageName} onChange={(event) => setStageName(event.target.value)} placeholder="Ex.: Aguardando documentação" className="border-input bg-background" aria-label="Nome da nova etapa" /><Button type="submit" size="sm" className="h-9"><Plus />Adicionar</Button></div></form>
            </TabsContent>
            <TabsContent value="funnels" className="mt-0">
              <h3 className="text-xs font-semibold text-foreground">Funis comerciais</h3><p className="mt-1 text-[11px] text-muted-foreground">Crie funis e escolha qual será usado por padrão.</p>
              <div className="mt-4 space-y-2">
                {funnels.map((funnel) => (
                  <div key={funnel.id} className="flex items-center gap-3 rounded-xl border bg-surface/60 p-4"><span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><Layers3 className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-foreground">{funnel.name}</p><p className="mt-1 text-[10px] text-muted-foreground">{funnel.id === defaultFunnel ? "Funil padrão" : "Funil disponível"}</p></div>{funnel.id === defaultFunnel ? <span className="flex items-center gap-1 text-[10px] font-medium text-success"><Check className="size-3.5" />Padrão</span> : <Button type="button" variant="outline" size="sm" onClick={() => { onDefaultFunnelChange(funnel.id); toast.success("Funil padrão atualizado"); }}>Definir padrão</Button>}</div>
                ))}
              </div>
              <form onSubmit={addFunnel} className="mt-5 rounded-xl border border-dashed bg-primary/5 p-4"><FieldLabel>Novo funil</FieldLabel><div className="flex gap-2"><Input required value={funnelName} onChange={(event) => setFunnelName(event.target.value)} placeholder="Ex.: Funil de locação" className="border-input bg-background" aria-label="Nome do novo funil" /><Button type="submit" size="sm" className="h-9"><Plus />Criar</Button></div></form>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
