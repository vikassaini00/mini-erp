// Path: src/components/communication/MessageThread.tsx

"use client";

import React, { useEffect, useState, useRef, useCallback, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';
import { Send, Loader2, UserCircle, Paperclip } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';

import { fetchMessagesForConversationAction } from '@/lib/actions/communication/conversations/messages';
import { sendMessageAction } from '@/lib/actions/communication/conversations/send-message';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";


interface ActionState {
  success: boolean;
  message?: string;
}

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_staff_id: string | null;
  sender_parent_id: string | null;
  sender: {
    id: string;
    name: string;
    type: "staff" | "parent";
    avatar_url?: string | null;
  };
}

// --- Helper Components ---

function DateSeparator({ date }: { date: string }) {
  const d = new Date(date);
  let text = format(d, "PPP");
  if (isToday(d)) text = "Today";
  else if (isYesterday(d)) text = "Yesterday";

  return (
    <div className="relative text-center my-6">
      <Separator />
      <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-3 text-xs text-muted-foreground font-medium">
        {text}
      </span>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="icon"
      disabled={pending}
      className="bg-primary hover:bg-primary/90 rounded-full h-9 w-9 shrink-0"
    >
      {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
    </Button>
  );
}

// --- Main Component ---
interface MessageThreadProps {
  conversationId: string;
  currentUserId: string;
  currentUserType: "staff" | "parent";
  conversationSubject?: string;
}

export function MessageThread({
  conversationId,
  currentUserId,
  currentUserType,
  conversationSubject,
}: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const loadMessages = useCallback(async () => {
    const fetchedMessages = await fetchMessagesForConversationAction(conversationId);
    setMessages(fetchedMessages);
  }, [conversationId]);

  useEffect(() => {
    if (conversationId) {
      setIsLoading(true);
      loadMessages().finally(() => setIsLoading(false));
    }
  }, [conversationId, loadMessages]);

  useEffect(() => {
    const behavior = isLoading ? 'auto' : 'smooth';
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, [messages, isLoading]);

  // ✅ useActionState from react-dom
  const [state, formAction] = useActionState<ActionState, FormData>(
    (prevState: ActionState, formData: FormData): Promise<ActionState> => sendMessageAction(prevState, formData),
    {
      success: false,
      message: ""
    }
  );

  useEffect(() => {
    if (state.message && !state.success) {
      toast.error("Failed to send reply", { description: state.message });
    }
    if (state.success) {
      formRef.current?.reset();
      loadMessages();
    }
  }, [state, loadMessages]);

  return (
    <div className="flex flex-col h-full bg-background">
      {conversationSubject && (
        <header className="p-4 border-b flex items-center gap-4 shrink-0">
          <Avatar>
            <AvatarFallback>{conversationSubject.substring(0, 1)}</AvatarFallback>
          </Avatar>
          <h2 className="font-semibold text-lg truncate">{conversationSubject}</h2>
        </header>
      )}

      <div className="flex-1 p-4 md:p-6 space-y-2 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-16 w-3/4 self-start rounded-lg" />
            <Skeleton className="h-20 w-3/4 self-end rounded-lg ml-auto" />
            <Skeleton className="h-12 w-1/2 self-start rounded-lg" />
          </div>
        ) : (
          messages.map((msg, index) => {
            const prevMsg = messages[index - 1];
            const showDateSeparator =
              !prevMsg ||
              new Date(msg.created_at).toDateString() !==
                new Date(prevMsg.created_at).toDateString();

            const isMe =
              (currentUserType === "staff" && msg.sender_staff_id === currentUserId) ||
              (currentUserType === "parent" && msg.sender_parent_id === currentUserId);

            return (
              <React.Fragment key={msg.id}>
                {showDateSeparator && <DateSeparator date={msg.created_at} />}

                <div
                  className={cn(
                    "group flex items-end gap-3 w-full",
                    isMe ? "justify-end" : "justify-start"
                  )}
                >
                  {!isMe && (
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={msg.sender?.avatar_url ?? undefined} />
                      <AvatarFallback>
                        <UserCircle className="h-5 w-5 text-muted-foreground" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "relative max-w-sm md:max-w-md lg:max-w-lg px-3.5 py-2.5 rounded-2xl",
                      isMe
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-muted rounded-bl-none"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    <p className="absolute bottom-1 right-2 text-[10px] opacity-0 group-hover:opacity-70 transition-opacity duration-300">
                      {format(new Date(msg.created_at), "p")}
                    </p>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form
        ref={formRef}
        action={formAction}
        className="p-2 md:p-4 border-t bg-background/80 backdrop-blur-sm shrink-0"
      >
        <input type="hidden" name="conversationId" value={conversationId} />
        <div className="relative flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="shrink-0 text-muted-foreground"
          >
            <Paperclip className="h-5 w-5" />
          </Button>
          <Textarea
            name="content"
            placeholder="Type a message..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                formRef.current?.requestSubmit();
              }
            }}
            rows={1}
            className="flex-1 resize-none rounded-full border-input bg-muted px-4 py-2 text-sm focus-visible:ring-1 focus-visible:ring-ring"
          />
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}