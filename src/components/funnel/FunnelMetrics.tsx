import {
  BadgeDollarSign,
  CircleCheckBig,
  CircleX,
  ClockAlert,
  Info,
  Landmark,
  Percent,
  Scale,
  UsersRound,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatCurrency, type FunnelSummary } from "@/lib/funnel";
import { cn } from "@/lib/utils";

interface Metric {
  label: string;
  value: string;
  description: string;
  tooltip: string;
  icon: LucideIcon;
  tone: "primary" | "success" | "destructive" | "info" | "warning";
}

export function FunnelMetrics({ summary, outsideWindow }: { summary: FunnelSummary; outsideWindow: number }) {
  const metrics: Metric[] = [
    { label: "Oportunidades abertas", value: String(summary.openCount), description: "Negociações em andamento", tooltip: "Oportunidades que ainda não foram ganhas ou perdidas.", icon: UsersRound, tone: "primary" },
    { label: "Oportunidades ganhas", value: String(summary.wonCount), description: "Vendas confirmadas no período", tooltip: "Oportunidades com situação comercial ganha.", icon: CircleCheckBig, tone: "success" },
    { label: "Oportunidades perdidas", value: String(summary.lostCount), description: "Negociações encerradas", tooltip: "Oportunidades marcadas como perdidas no período.", icon: CircleX, tone: "destructive" },
    { label: "Taxa de conversão", value: `${summary.conversionRate.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`, description: "Ganhas sobre encerradas", tooltip: "Ganhas ÷ (ganhas + perdidas). Sem oportunidades encerradas, a taxa é 0%.", icon: Percent, tone: "info" },
    { label: "Valor em pipeline", value: formatCurrency(summary.pipelineValue, true), description: "Estimativa das oportunidades abertas", tooltip: "Soma dos valores estimados. Não representa vendas confirmadas.", icon: WalletCards, tone: "primary" },
    { label: "Pipeline ponderado", value: formatCurrency(summary.weightedPipeline, true), description: "Estimativa × probabilidade", tooltip: "Soma do valor estimado multiplicado pela probabilidade informada em cada oportunidade aberta.", icon: Scale, tone: "primary" },
    { label: "Vendas confirmadas", value: formatCurrency(summary.confirmedSales, true), description: "Valor de oportunidades ganhas", tooltip: "Vendas efetivamente confirmadas. Não significa que o pagamento foi recebido.", icon: BadgeDollarSign, tone: "success" },
    { label: "Valores recebidos", value: formatCurrency(summary.receivedValues, true), description: "Pagamentos registrados", tooltip: "Soma dos pagamentos registrados, independente do valor restante da venda.", icon: Landmark, tone: "success" },
  ];

  return (
    <section aria-label="Resumo comercial" className="mt-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-8">
        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className="group animate-card-enter rounded-xl border bg-card/80 p-4 shadow-card transition-colors hover:border-input hover:bg-card"
            style={{ animationDelay: `${index * 35}ms` }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className={cn(
                "flex size-8 items-center justify-center rounded-lg border",
                metric.tone === "primary" && "border-primary/15 bg-primary/10 text-primary",
                metric.tone === "success" && "border-success/15 bg-success/10 text-success",
                metric.tone === "destructive" && "border-destructive/15 bg-destructive/10 text-destructive",
                metric.tone === "info" && "border-info/15 bg-info/10 text-info",
                metric.tone === "warning" && "border-warning/15 bg-warning/10 text-warning",
              )}>
                <metric.icon className="size-4" />
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button type="button" className="rounded-full p-0.5 text-muted-foreground/60 transition-colors hover:text-foreground" aria-label={`Sobre ${metric.label}`}>
                    <Info className="size-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-64 border bg-popover text-popover-foreground shadow-card">{metric.tooltip}</TooltipContent>
              </Tooltip>
            </div>
            <p key={metric.value} className="mt-4 animate-value-enter font-display text-[22px] font-bold tracking-tight text-foreground">{metric.value}</p>
            <h2 className="mt-1 text-[11px] font-semibold leading-4 text-foreground/90">{metric.label}</h2>
            <p className="mt-1 hidden text-[10px] leading-4 text-muted-foreground xl:block 2xl:hidden">{metric.description}</p>
          </article>
        ))}
      </div>
      {outsideWindow > 0 && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <ClockAlert className="size-3.5 text-warning" />
          <span><strong className="font-semibold text-warning">{outsideWindow} oportunidades</strong> estão fora da janela de contato de 24 horas.</span>
        </div>
      )}
    </section>
  );
}
