import { useState } from "react";
import { Bot, CheckCircle2, ChevronDown, ExternalLink, FileCheck2, Files, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, type FunnelSummary, type Receipt } from "@/lib/funnel";
import { cn } from "@/lib/utils";

export function ReceiptsPanel({
  receipts,
  summary,
  onOpenConversation,
}: {
  receipts: Receipt[];
  summary: FunnelSummary;
  onOpenConversation: (conversationId: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const aiReceipts = receipts.filter((receipt) => receipt.origin === "ai");
  const aiValue = aiReceipts.reduce((total, receipt) => total + receipt.amount, 0);

  return (
    <section className="mt-5 overflow-hidden rounded-xl border bg-surface/75 shadow-card" aria-labelledby="receipts-title">
      <div className="grid gap-4 p-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center md:p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary"><Bot className="size-5" /></span>
          <div>
            <h2 id="receipts-title" className="whitespace-nowrap text-xs font-semibold text-foreground">Leituras da IA</h2>
            <p className="mt-1 whitespace-nowrap text-sm font-semibold text-foreground">{formatCurrency(aiValue)} <span className="text-xs font-normal text-muted-foreground">· {aiReceipts.length} comprovantes</span></p>
            <p className="mt-1 text-[9px] font-medium uppercase tracking-wide text-primary">Aguardando confirmação</p>
          </div>
        </div>
        <div className="flex items-center gap-3 md:border-l md:pl-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-success/15 bg-success/10 text-success"><CheckCircle2 className="size-5" /></span>
          <div>
            <h2 className="text-xs font-semibold text-foreground">Vendas confirmadas</h2>
            <p className="mt-1 text-sm font-semibold text-foreground">{formatCurrency(summary.confirmedSales)} <span className="text-xs font-normal text-muted-foreground">· {summary.wonCount} vendas</span></p>
          </div>
        </div>
        <div className="flex items-center gap-3 md:border-l md:pl-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-info/15 bg-info/10 text-info"><Files className="size-5" /></span>
          <div>
            <h2 className="text-xs font-semibold text-foreground">Enviados pelo vendedor</h2>
            <p className="mt-1 text-sm font-semibold text-foreground">{receipts.filter((receipt) => receipt.origin === "seller").length} {receipts.filter((receipt) => receipt.origin === "seller").length === 1 ? "arquivo" : "arquivos"} <span className="text-xs font-normal text-muted-foreground">· fora do total da IA</span></p>
          </div>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => setExpanded((value) => !value)} className="justify-self-start text-xs md:justify-self-end" aria-expanded={expanded}>
          {expanded ? "Ocultar" : "Ver comprovantes"}
          <ChevronDown className={cn("transition-transform", expanded && "rotate-180")} />
        </Button>
      </div>

      {expanded && (
        <div className="animate-card-enter border-t bg-background/25">
          <div className="flex items-start gap-2 border-b px-5 py-3 text-[11px] leading-5 text-muted-foreground">
            <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
            Uma leitura da IA não confirma uma venda. Arquivos enviados pelo vendedor aparecem apenas na lista, sem entrar no total lido pela IA.
          </div>
          <div className="kanban-scroll overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3">Data da leitura</th>
                  <th className="px-4 py-3">Origem / arquivo</th>
                  <th className="px-4 py-3">Valor identificado</th>
                  <th className="px-4 py-3">Anúncio relacionado</th>
                  <th className="px-5 py-3 text-right">Conversa</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((receipt) => (
                  <tr key={receipt.id} className="border-b last:border-0 hover:bg-secondary/30">
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">{formatDate(receipt.date)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className={cn("size-4", receipt.origin === "ai" ? "text-primary" : "text-info")} />
                        <span className="text-xs text-foreground">{receipt.fileType}</span>
                        <span className={cn("rounded-full px-2 py-0.5 text-[9px] font-medium", receipt.origin === "ai" ? "bg-primary/10 text-primary" : "bg-info/10 text-info")}>{receipt.origin === "ai" ? "Leitura IA" : "Vendedor"}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-foreground">{formatCurrency(receipt.amount)}</td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">{receipt.listing}</td>
                    <td className="px-5 py-3.5 text-right">
                      <Button type="button" variant="ghost" size="sm" onClick={() => onOpenConversation(receipt.conversationId)} className="text-xs text-primary">
                        Abrir conversa <ExternalLink />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
