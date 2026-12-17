import { CheckCircle2, Clock3, Circle, CircleX, TimerOff } from "lucide-react";

import { getInitials, type CommercialStatus, type ContactWindow } from "@/lib/funnel";
import { cn } from "@/lib/utils";

const statusLabels: Record<CommercialStatus, string> = {
  open: "Aberta",
  won: "Ganha",
  lost: "Perdida",
};

const windowLabels: Record<ContactWindow, string> = {
  active: "Janela ativa",
  expiring: "Janela expira em breve",
  expired: "Fora da janela de 24h",
};

export function OwnerAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-[10px] font-semibold text-primary",
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

export function StatusBadge({ status }: { status: CommercialStatus }) {
  const Icon = status === "won" ? CheckCircle2 : status === "lost" ? CircleX : Circle;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium",
        status === "open" && "border-info/20 bg-info/10 text-info",
        status === "won" && "border-success/20 bg-success/10 text-success",
        status === "lost" && "border-destructive/20 bg-destructive/10 text-destructive",
      )}
    >
      <Icon className="size-3" />
      {statusLabels[status]}
    </span>
  );
}

export function ContactWindowBadge({ window, compact = false }: { window: ContactWindow; compact?: boolean }) {
  const Icon = window === "expired" ? TimerOff : Clock3;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium",
        window === "active" && "text-success",
        window === "expiring" && "text-warning",
        window === "expired" && "text-destructive",
      )}
    >
      <Icon className="size-3.5 shrink-0" />
      {compact && window === "active" ? "24h ativa" : windowLabels[window]}
    </span>
  );
}

export function FieldLabel({ children }: { children: string }) {
  return <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{children}</span>;
}
