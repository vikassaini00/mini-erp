// src/components/communication/ConversationList.tsx - POLISHED & CORRECTED

"use client";

import { Button } from "@/components/ui/button";
import { PlusCircle, UserCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatDistanceToNow } from 'date-fns';
import { cn } from "@/lib/utils"; // Make sure you have this utility from shadcn
import type { ConversationSummary } from '@/lib/types/communication';

interface ConversationListProps {
  conversations: ConversationSummary[];
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  searchTerm?: string;
}

export function ConversationList({ 
  conversations, 
  selectedConversationId, 
  onSelectConversation, 
  onNewConversation,
  searchTerm 
}: ConversationListProps) {

  const filteredConversations = searchTerm
    ? conversations.filter(c => {
        const participant = c.participant_name || '';
        const subject = c.subject || '';
        const search = searchTerm.toLowerCase();
        return participant.toLowerCase().includes(search) || subject.toLowerCase().includes(search);
      })
    : conversations;

  return (
    // ✅ Main container is a flex column that fills the height
    <div className="flex flex-col h-full">
      <div className="p-3 border-b shrink-0">
        <Button className="w-full" onClick={onNewConversation}>
          <PlusCircle className="mr-2 h-4 w-4" /> Compose
        </Button>
      </div>
      
      {/* ✅ This div will take up the remaining space and handle scrolling */}
      <div className="flex-grow overflow-y-auto">
        {filteredConversations.length > 0 ? (
          <div> {/* No extra flex needed here */}
            {filteredConversations.map(convo => (
              <button
                key={convo.conversation_id}
                onClick={() => onSelectConversation(convo.conversation_id)}
                className={cn(
                  "w-full text-left p-3 border-b flex gap-3 items-start",
                  "hover:bg-accent focus:outline-none focus-visible:bg-accent transition-colors",
                  selectedConversationId === convo.conversation_id ? "bg-accent" : "bg-transparent"
                )}
              >
                <Avatar className="h-10 w-10 border">
                  <AvatarImage src={convo.participant_avatar_url || undefined} />
                  <AvatarFallback><UserCircle className="h-6 w-6 text-muted-foreground" /></AvatarFallback>
                </Avatar>
                
                <div className="flex-grow overflow-hidden">
                  <div className="flex items-baseline justify-between">
                    <p className="font-semibold text-sm truncate pr-2">{convo.participant_name}</p>
                    <p className="text-xs text-muted-foreground shrink-0">
                      {formatDistanceToNow(new Date(convo.last_reply_at), { addSuffix: true })}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground font-medium truncate">{convo.subject}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className={cn(
                      "text-xs text-muted-foreground truncate pr-2",
                      convo.has_unread && "font-bold text-primary"
                    )}>
                      {convo.last_message_preview || "No messages yet."}
                    </p>
                    {convo.has_unread && (
                      <div className="h-2 w-2 rounded-full bg-blue-500 shrink-0"></div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="p-4 text-center text-sm text-muted-foreground mt-8">
            <p className="font-semibold">No Conversations Found</p>
            {searchTerm ? (
              <p className="text-xs mt-1">Try a different search term.</p>
            ) : (
              <p className="text-xs mt-1">Click &quot;Compose&quot; to start a new message.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}