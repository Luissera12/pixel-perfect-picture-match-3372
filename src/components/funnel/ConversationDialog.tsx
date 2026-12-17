import { ArrowUpRight, MessageSquareText } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Opportunity } from "@/lib/funnel";
import { OwnerAvatar } from "./shared";

export function ConversationDialog({ conversationId, opportunities, onClose }: { conversationId: string | null; opportunities: Opportunity[]; onClose: () => void }) {
  const match = opportunities.flatMap((opportunity) => opportunity.conversations.map((conversation) => ({ opportunity, conversation }))).find(({ conversation }) => conversation.id === conversationId);

  return (
    <Dialog open={Boolean(conversationId && match)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border bg-popover sm:max-w-[500px]">
        {match && <>
          <DialogHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-success/10 text-success"><MessageSquareText className="size-5" /></div>
            <DialogTitle className="font-display">Conversa com {match.opportunity.contact}</DialogTitle>
            <DialogDescription>{match.conversation.channel} · {match.conversation.updatedAt}</DialogDescription>
          </DialogHeader>
          <div className="rounded-xl border bg-surface/60 p-4">
            <div className="flex items-center gap-3"><OwnerAvatar name={match.opportunity.contact} /><div><p className="text-xs font-semibold text-foreground">{match.opportunity.contact}</p><p className="mt-0.5 text-[10px] text-muted-foreground">{match.opportunity.listing}</p></div></div>
            <div className="mt-4 max-w-[90%] rounded-xl rounded-tl-sm bg-secondary p-3 text-xs leading-5 text-foreground">{match.conversation.lastMessage}</div>
          </div>
          <p className="text-[11px] leading-5 text-muted-foreground">Esta prévia representa a conversa vinculada. A abertura completa no Monitor será conectada ao DashGerencial original.</p>
          <DialogFooter><Button type="button" variant="ghost" onClick={onClose}>Fechar</Button><Button type="button" onClick={() => toast.info("Abertura no Monitor pendente de integração", { description: "O módulo Monitor não está incluído nesta versão independente." })}>Abrir no Monitor<ArrowUpRight /></Button></DialogFooter>
        </>}
      </DialogContent>
    </Dialog>
  );
}
