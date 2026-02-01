"use client";

import React, { useEffect, useState, useTransition, useRef } from "react";
import { supabase } from "@/lib/supabase/browser";
import type { Message } from "@/lib/types/communication";

interface MessageThreadProps {
  initialMessages: Message[];
  conversationId: string;
  currentStaffId: string;
  sendMessage: (
    conversationId: string,
    content: string
  ) => Promise<{ success: boolean; message?: string }>;
  markAsRead: (conversationId: string) => void;
}

export function MessageThread({
  initialMessages,
  conversationId,
  currentStaffId,
  sendMessage,
  markAsRead,
}: MessageThreadProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [newMessage, setNewMessage] = useState("");
  const [, startSendTransition] = useTransition(); // removed isSending since unused
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  useEffect(() => {
    markAsRead(conversationId);
  }, [conversationId, markAsRead]);

  useEffect(() => {
    const channel = supabase.channel(`messages-for-${conversationId}`);
    const subscription = channel
      .on<Message>(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => [...prev, newMsg]);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(subscription);
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Make sure you call this on a button or form submit
  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    startSendTransition(async () => {
      const optimisticMessage: Message = {
        id: `optimistic-${Date.now()}`,
        content: newMessage,
        created_at: new Date().toISOString(),
        sender_staff_id: currentStaffId,
        sender_parent_id: null,
        sender: {
          id: currentStaffId,
          name: "You",
          type: "staff",
        },
      };
      setMessages((prev) => [...prev, optimisticMessage]);
      setNewMessage("");
      const result = await sendMessage(conversationId, newMessage);
      if (!result.success) {
        // handle error if needed
      }
    });
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Your existing UI JSX here */}

      {/* Example input + send button */}
      <div className="mt-auto p-4 flex gap-2">
        <input
          type="text"
          className="flex-grow border rounded p-2"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />
        <button
          onClick={handleSendMessage}
          className="bg-primary text-white px-4 rounded"
          disabled={!newMessage.trim()}
        >
          Send
        </button>
      </div>

      <div ref={messagesEndRef} />
    </div>
  );
}
