import type { Opportunity, Receipt, Stage } from "./funnel";

export const DEMO_TODAY = "2026-12-17";
export const OWNERS = ["Ana Souza", "Carlos Lima", "Sofia Mendes"];

export const initialStages: Stage[] = [
  { id: "entrada", name: "Novas oportunidades", tone: "violet", active: true },
  { id: "qualificacao", name: "Qualificação", tone: "blue", active: true },
  { id: "proposta", name: "Proposta enviada", tone: "amber", active: true },
  { id: "negociacao", name: "Negociação", tone: "orange", active: true },
  { id: "fechamento", name: "Fechamento", tone: "green", active: true },
];

const aiReceipts: Receipt[] = [
  {
    id: "rec-1",
    date: "2026-12-17",
    fileType: "PDF",
    amount: 18500,
    listing: "Apartamento Jardins",
    origin: "ai",
    conversationId: "conv-12",
  },
  {
    id: "rec-2",
    date: "2026-12-16",
    fileType: "Imagem",
    amount: 12400,
    listing: "Sala comercial Centro",
    origin: "ai",
    conversationId: "conv-13",
  },
  {
    id: "rec-3",
    date: "2026-12-15",
    fileType: "PDF",
    amount: 9800,
    listing: "Casa Alto da Serra",
    origin: "ai",
    conversationId: "conv-10",
  },
];

const sellerReceipt: Receipt = {
  id: "rec-4",
  date: "2026-12-16",
  fileType: "Imagem",
  amount: 6200,
  listing: "Apartamento Jardins",
  origin: "seller",
  conversationId: "conv-12",
};

export const allReceipts = [...aiReceipts, sellerReceipt];

type OpportunitySeed = Omit<
  Opportunity,
  "funnelId" | "confirmedValue" | "payments" | "receipts" | "activities" | "history" | "conversations"
> &
  Partial<
    Pick<
      Opportunity,
      "funnelId" | "confirmedValue" | "payments" | "receipts" | "activities" | "history" | "conversations"
    >
  >;

function opportunity(seed: OpportunitySeed): Opportunity {
  return {
    funnelId: "main",
    confirmedValue: 0,
    payments: [],
    receipts: [],
    activities: [],
    conversations: [],
    ...seed,
    history: seed.history ?? [
      {
        id: `created-${seed.id}`,
        title: "Oportunidade criada",
        detail: `Responsável inicial: ${seed.owner}.`,
        date: "12 dez. 2026 · 09:30",
        kind: "system",
      },
    ],
  };
}

export const initialOpportunities: Opportunity[] = [
  opportunity({
    id: "opp-1",
    contact: "Marina Duarte",
    owner: "Ana Souza",
    stageId: "entrada",
    status: "open",
    contactWindow: "active",
    estimatedValue: 28500,
    probability: 20,
    updatedAt: "2026-12-17",
    listing: "Apartamento Jardins",
    activities: [
      { id: "act-1", title: "Retornar contato sobre documentação", dueDate: "2026-12-16", dueTime: "14:00", type: "Ligação", status: "scheduled" },
    ],
    conversations: [{ id: "conv-1", channel: "WhatsApp", lastMessage: "Vou separar os documentos e te retorno.", updatedAt: "Hoje, 10:42" }],
  }),
  opportunity({
    id: "opp-2",
    contact: "Rafael Costa",
    owner: "Carlos Lima",
    stageId: "entrada",
    status: "open",
    contactWindow: "expiring",
    estimatedValue: 18200,
    probability: 15,
    updatedAt: "2026-12-16",
    listing: "Sala comercial Centro",
    activities: [
      { id: "act-2", title: "Enviar opções de horário para visita", dueDate: "2026-12-18", dueTime: "09:30", type: "Mensagem", status: "scheduled" },
    ],
    conversations: [{ id: "conv-2", channel: "WhatsApp", lastMessage: "Pode ser na quinta pela manhã?", updatedAt: "Ontem, 17:18" }],
  }),
  opportunity({
    id: "opp-3",
    contact: "Beatriz Lima",
    owner: "Ana Souza",
    stageId: "entrada",
    status: "open",
    contactWindow: "expired",
    estimatedValue: 42000,
    probability: 25,
    updatedAt: "2026-12-15",
    listing: "Casa Alto da Serra",
    activities: [
      { id: "act-3", title: "Confirmar interesse no imóvel", dueDate: "2026-12-15", dueTime: "16:00", type: "Ligação", status: "scheduled" },
    ],
  }),
  opportunity({
    id: "opp-4",
    contact: "Eduardo Martins",
    owner: "Carlos Lima",
    stageId: "entrada",
    status: "open",
    contactWindow: "active",
    estimatedValue: 12900,
    probability: 10,
    updatedAt: "2026-12-12",
    listing: "Studio Vila Nova",
  }),
  opportunity({
    id: "opp-5",
    contact: "Camila Rocha",
    owner: "Ana Souza",
    stageId: "qualificacao",
    status: "open",
    contactWindow: "active",
    estimatedValue: 36700,
    probability: 35,
    updatedAt: "2026-12-17",
    listing: "Apartamento Parque Verde",
    activities: [
      { id: "act-4", title: "Validar faixa de investimento", dueDate: "2026-12-19", dueTime: "11:00", type: "Reunião", status: "scheduled" },
    ],
    conversations: [{ id: "conv-5", channel: "WhatsApp", lastMessage: "O valor está dentro do que buscamos.", updatedAt: "Hoje, 09:05" }],
  }),
  opportunity({
    id: "opp-6",
    contact: "Lucas Almeida",
    owner: "Sofia Mendes",
    stageId: "qualificacao",
    status: "open",
    contactWindow: "expired",
    estimatedValue: 24800,
    probability: 40,
    updatedAt: "2026-12-14",
    listing: "Cobertura Vista Azul",
  }),
  opportunity({
    id: "opp-7",
    contact: "Fernanda Dias",
    owner: "Carlos Lima",
    stageId: "qualificacao",
    status: "open",
    contactWindow: "active",
    estimatedValue: 31500,
    probability: 30,
    updatedAt: "2026-12-13",
    listing: "Apartamento Jardins",
  }),
  opportunity({
    id: "opp-8",
    contact: "Bruno Vieira",
    owner: "Ana Souza",
    stageId: "proposta",
    status: "open",
    contactWindow: "expiring",
    estimatedValue: 56400,
    probability: 55,
    updatedAt: "2026-12-16",
    listing: "Casa Alto da Serra",
    activities: [
      { id: "act-5", title: "Revisar minuta da proposta", dueDate: "2026-12-18", dueTime: "15:30", type: "Tarefa", status: "scheduled" },
    ],
    conversations: [{ id: "conv-8", channel: "WhatsApp", lastMessage: "Recebi a proposta, vou analisar com calma.", updatedAt: "Ontem, 14:26" }],
  }),
  opportunity({
    id: "opp-9",
    contact: "Renata Castro",
    owner: "Sofia Mendes",
    stageId: "proposta",
    status: "open",
    contactWindow: "active",
    estimatedValue: 43800,
    probability: 60,
    updatedAt: "2026-12-15",
    listing: "Sala comercial Centro",
  }),
  opportunity({
    id: "opp-10",
    contact: "André Moreira",
    owner: "Carlos Lima",
    stageId: "negociacao",
    status: "open",
    contactWindow: "active",
    estimatedValue: 78500,
    probability: 75,
    updatedAt: "2026-12-17",
    listing: "Cobertura Vista Azul",
    receipts: [aiReceipts[2]!],
    conversations: [{ id: "conv-10", channel: "WhatsApp", lastMessage: "Segue o comprovante da reserva.", updatedAt: "Hoje, 08:48" }],
  }),
  opportunity({
    id: "opp-11",
    contact: "Helena Santos",
    owner: "Ana Souza",
    stageId: "negociacao",
    status: "open",
    contactWindow: "expired",
    estimatedValue: 64900,
    probability: 70,
    updatedAt: "2026-12-14",
    listing: "Apartamento Parque Verde",
  }),
  opportunity({
    id: "opp-12",
    contact: "Paulo Henrique",
    owner: "Ana Souza",
    stageId: "fechamento",
    status: "won",
    contactWindow: "active",
    estimatedValue: 58400,
    probability: 100,
    confirmedValue: 58400,
    updatedAt: "2026-12-17",
    listing: "Apartamento Jardins",
    payments: [{ id: "pay-1", amount: 35000, date: "2026-12-17", method: "Transferência" }],
    receipts: [aiReceipts[0]!, sellerReceipt],
    conversations: [{ id: "conv-12", channel: "WhatsApp", lastMessage: "Obrigado! Agora aguardo os próximos passos.", updatedAt: "Hoje, 11:12" }],
    history: [
      { id: "hist-12a", title: "Venda confirmada", detail: "Venda confirmada por Ana Souza. Pagamentos continuam sendo acompanhados separadamente.", date: "17 dez. 2026 · 10:20", kind: "status" },
      { id: "hist-12b", title: "Etapa atualizada", detail: "Oportunidade movida para Fechamento.", date: "16 dez. 2026 · 16:45", kind: "stage" },
    ],
  }),
  opportunity({
    id: "opp-13",
    contact: "Juliana Freitas",
    owner: "Sofia Mendes",
    stageId: "fechamento",
    status: "won",
    contactWindow: "active",
    estimatedValue: 39000,
    probability: 100,
    confirmedValue: 39000,
    updatedAt: "2026-12-16",
    listing: "Sala comercial Centro",
    payments: [{ id: "pay-2", amount: 29900, date: "2026-12-16", method: "Pix" }],
    receipts: [aiReceipts[1]!],
    conversations: [{ id: "conv-13", channel: "WhatsApp", lastMessage: "Comprovante enviado, consegue confirmar?", updatedAt: "Ontem, 15:02" }],
  }),
  opportunity({
    id: "opp-14",
    contact: "Diego Barros",
    owner: "Carlos Lima",
    stageId: "fechamento",
    status: "lost",
    contactWindow: "expired",
    estimatedValue: 21500,
    probability: 0,
    updatedAt: "2026-12-13",
    listing: "Studio Vila Nova",
    history: [
      { id: "hist-14a", title: "Oportunidade perdida", detail: "Cliente optou por outra alternativa.", date: "13 dez. 2026 · 13:10", kind: "status" },
      { id: "hist-14b", title: "Etapa atualizada", detail: "Oportunidade movida para Fechamento.", date: "12 dez. 2026 · 10:30", kind: "stage" },
    ],
  }),
];
