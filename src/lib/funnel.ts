export type CommercialStatus = "open" | "won" | "lost";
export type ContactWindow = "active" | "expiring" | "expired";
export type ActivityStatus = "scheduled" | "completed" | "cancelled";
export type StageTone = "violet" | "blue" | "amber" | "orange" | "green";

export interface Stage {
  id: string;
  name: string;
  tone: StageTone;
  active: boolean;
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  method: string;
}

export interface Receipt {
  id: string;
  date: string;
  fileType: string;
  amount: number;
  listing: string;
  origin: "ai" | "seller";
  conversationId: string;
}

export interface Activity {
  id: string;
  title: string;
  dueDate: string;
  dueTime: string;
  type: string;
  status: ActivityStatus;
}

export interface HistoryEvent {
  id: string;
  title: string;
  detail: string;
  date: string;
  kind: "stage" | "status" | "owner" | "system";
}

export interface Conversation {
  id: string;
  channel: string;
  lastMessage: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  funnelId: string;
  contact: string;
  owner: string;
  stageId: string;
  status: CommercialStatus;
  contactWindow: ContactWindow;
  estimatedValue: number;
  probability: number;
  confirmedValue: number;
  updatedAt: string;
  listing: string;
  payments: Payment[];
  receipts: Receipt[];
  activities: Activity[];
  history: HistoryEvent[];
  conversations: Conversation[];
}

export interface FunnelSummary {
  openCount: number;
  wonCount: number;
  lostCount: number;
  conversionRate: number;
  pipelineValue: number;
  weightedPipeline: number;
  confirmedSales: number;
  receivedValues: number;
}

export function getFunnelSummary(opportunities: Opportunity[]): FunnelSummary {
  const open = opportunities.filter((item) => item.status === "open");
  const won = opportunities.filter((item) => item.status === "won");
  const lost = opportunities.filter((item) => item.status === "lost");
  const closedCount = won.length + lost.length;

  return {
    openCount: open.length,
    wonCount: won.length,
    lostCount: lost.length,
    conversionRate: closedCount === 0 ? 0 : (won.length / closedCount) * 100,
    pipelineValue: open.reduce((total, item) => total + item.estimatedValue, 0),
    weightedPipeline: open.reduce(
      (total, item) => total + item.estimatedValue * (item.probability / 100),
      0,
    ),
    confirmedSales: won.reduce((total, item) => total + item.confirmedValue, 0),
    receivedValues: opportunities.reduce(
      (total, item) =>
        total + item.payments.reduce((paymentTotal, payment) => paymentTotal + payment.amount, 0),
      0,
    ),
  };
}

export function moveOpportunityToStage(
  opportunity: Opportunity,
  stageId: string,
  stageName: string,
): Opportunity {
  if (opportunity.stageId === stageId) return opportunity;

  return {
    ...opportunity,
    stageId,
    history: [
      {
        id: `stage-${opportunity.id}-${opportunity.history.length + 1}`,
        title: "Etapa atualizada",
        detail: `Oportunidade movida para ${stageName}. A situação comercial não foi alterada.`,
        date: "17 dez. 2026 · agora",
        kind: "stage",
      },
      ...opportunity.history,
    ],
  };
}

export function formatCurrency(value: number, compact = false) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 2,
  }).format(value);
}

export function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${day}/${month}/${year}`;
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}
