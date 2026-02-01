// src/components/communication/ComposeMessage.tsx

"use client";

import { useState, useEffect, useTransition } from 'react';
import { getRecipientsAction } from '@/lib/actions/communication/recipients';
import { createConversationAction } from '@/lib/actions/communication/conversations/create';
import type { Recipient } from '@/lib/types/communication'; // Adjust the import path as
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Check, ChevronsUpDown, User, Users } from 'lucide-react';
import { toast } from 'sonner';
import { SubmitButton } from '@/components/ui/submit-button';
import { cn } from '@/lib/utils'; // Assuming you have a cn utility for classnames

interface ComposeMessageProps {
  preschoolId: string;
  onMessageSent: (conversationId: string) => void;
}

export function ComposeMessage({ preschoolId, onMessageSent }: ComposeMessageProps) {
  const [isPending, startTransition] = useTransition();
  
  // State for the recipient combobox
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [allRecipients, setAllRecipients] = useState<Recipient[]>([]);
  const [selectedRecipient, setSelectedRecipient] = useState<Recipient | null>(null);

  // Controlled state for form inputs
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  // Fetch all possible recipients when the component mounts
  useEffect(() => {
    getRecipientsAction(preschoolId).then(setAllRecipients);
  }, [preschoolId]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedRecipient || !subject.trim() || !message.trim()) {
      toast.error("Please select a recipient, and provide a subject and message.");
      return;
    }
    
    // This is where we would implement more complex logic to resolve group IDs.
    // For now, we assume the server action handles it, and we just send the ID.
    // This part is simplified for clarity but would need expansion for multi-select.
    const recipientIds = [selectedRecipient.id];
    // The type must be 'staff' or 'parent' for the action. 'group' is just for the UI.
    const recipientType = selectedRecipient.type === 'group' ? 'staff' : selectedRecipient.type;

    startTransition(async () => {
      const result = await createConversationAction(
        preschoolId,
        subject,
        message,
        recipientIds,
        recipientType
      );

      if (result.success && result.conversationId) {
        toast.success("Message sent successfully!");
        onMessageSent(result.conversationId); // Notify the parent to update the UI
        // Reset the form
        setSubject('');
        setMessage('');
        setSelectedRecipient(null);
      } else {
        toast.error("Failed to send message", { description: result.message });
      }
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">Compose New Message</h2>
        <p className="text-sm text-muted-foreground">Start a new conversation with a parent, staff, or group.</p>
      </div>

      <form onSubmit={handleFormSubmit} className="p-4 md:p-6 space-y-4 overflow-y-auto flex-grow">
        <div className="space-y-2">
          <Label htmlFor="recipient">To:</Label>
          <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={popoverOpen}
                className="w-full justify-between font-normal"
              >
                {selectedRecipient ? (
                  <div className="flex items-center gap-2">
                    {selectedRecipient.type === 'group' ? <Users className="h-4 w-4" /> : <User className="h-4 w-4" />}
                    {selectedRecipient.name}
                  </div>
                ) : (
                  <span className="text-muted-foreground">Select recipient or group...</span>
                )}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
              <Command>
                <CommandInput placeholder="Search recipient..." />
                <CommandList>
                  <CommandEmpty>No results found.</CommandEmpty>
                  <CommandGroup heading="Groups">
                    {allRecipients.filter(r => r.type === 'group').map(r => (
                      <CommandItem key={r.id} onSelect={() => { setSelectedRecipient(r); setPopoverOpen(false); }}>
                        <Check className={cn("mr-2 h-4 w-4", selectedRecipient?.id === r.id ? "opacity-100" : "opacity-0")} />
                        {r.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandGroup heading="Individuals">
                    {allRecipients.filter(r => r.type !== 'group').map(r => (
                      <CommandItem key={r.id} onSelect={() => { setSelectedRecipient(r); setPopoverOpen(false); }}>
                        <Check className={cn("mr-2 h-4 w-4", selectedRecipient?.id === r.id ? "opacity-100" : "opacity-0")} />
                        {r.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject">Subject</Label>
          <Input 
            id="subject" 
            name="subject" 
            placeholder="e.g., Question about upcoming field trip" 
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required 
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea 
            id="message" 
            name="message" 
            placeholder="Type your message here..." 
            rows={10} 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required 
          />
        </div>
        
        <div className="flex justify-end pt-2">
          <SubmitButton pending={isPending}>Send Message</SubmitButton>
        </div>
      </form>
    </div>
  );
}