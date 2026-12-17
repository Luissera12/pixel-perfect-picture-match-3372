import {
  BarChart3,
  Building2,
  ChevronDown,
  CircleDollarSign,
  ContactRound,
  LayoutDashboard,
  MessageSquareText,
  Settings2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";

const navigation = [
  { label: "Visão geral", icon: LayoutDashboard },
  { label: "Monitor", icon: MessageSquareText },
  { label: "Funil comercial", icon: CircleDollarSign, active: true },
  { label: "Contatos", icon: ContactRound },
  { label: "Relatórios", icon: BarChart3 },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span className="relative flex size-9 shrink-0 items-end justify-center gap-1 rounded-xl border border-primary/25 bg-primary/15 pb-2 shadow-card">
        <span className="h-3 w-1 rounded-full bg-primary" />
        <span className="h-5 w-1 rounded-full bg-primary" />
        <span className="h-4 w-1 rounded-full bg-success" />
        <Sparkles className="absolute -right-1 -top-1 size-3.5 text-primary" />
      </span>
      {!compact && (
        <div className="min-w-0">
          <div className="font-display text-[15px] font-bold tracking-tight text-foreground">Dash<span className="text-primary">Gerencial</span></div>
          <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Inteligência comercial</div>
        </div>
      )}
    </div>
  );
}

export function FunnelSidebar() {
  function openUnavailableModule(label: string) {
    toast.info(`${label} não faz parte desta demonstração`, {
      description: "A navegação será conectada aos módulos do DashGerencial original.",
    });
  }

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-[76px] items-center border-b border-sidebar-border px-5">
        <BrandMark />
      </div>

      <div className="px-4 pb-4 pt-5">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3 text-left transition-colors hover:bg-sidebar-accent"
          onClick={() => toast.info("Horizonte Imóveis", { description: "Empresa demonstrativa selecionada." })}
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
            <Building2 className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-foreground">Horizonte Imóveis</span>
            <span className="mt-0.5 block text-[10px] text-muted-foreground">Equipe comercial</span>
          </span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </button>
      </div>

      <nav className="flex-1 px-3" aria-label="Navegação principal">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">Workspace</p>
        <div className="space-y-1">
          {navigation.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => !item.active && openUnavailableModule(item.label)}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition-all",
                item.active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-card"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
              )}
              aria-current={item.active ? "page" : undefined}
            >
              {item.active && <span className="absolute -left-3 h-5 w-0.5 rounded-r-full bg-primary" />}
              <item.icon className={cn("size-[17px]", item.active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
              {item.label}
              {item.label === "Monitor" && <span className="ml-auto rounded-full bg-secondary px-1.5 py-0.5 text-[9px] text-muted-foreground">3</span>}
            </button>
          ))}
        </div>
        <p className="mb-2 mt-7 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">Sistema</p>
        <button
          type="button"
          onClick={() => openUnavailableModule("Configurações gerais")}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-foreground"
        >
          <Settings2 className="size-[17px]" />
          Configurações gerais
        </button>
      </nav>

      <div className="m-4 rounded-xl border border-primary/15 bg-primary/5 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Sparkles className="size-3.5 text-primary" />
          Visão inteligente
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Acompanhe negociações sem confundir previsão, venda e recebimento.</p>
      </div>

      <div className="flex items-center gap-3 border-t border-sidebar-border p-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">LG</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-foreground">Luís Gabriel</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">Administrador</p>
        </div>
        <Settings2 className="size-4 text-muted-foreground" />
      </div>
    </aside>
  );
}
