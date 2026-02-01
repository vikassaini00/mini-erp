"use client";

// ✅ Import useState and useEffect
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Link2, Copy, Check } from 'lucide-react';

interface ShareLinkButtonProps {
  preschoolIdentifier: string;
}

export function ShareLinkButton({ preschoolIdentifier }: ShareLinkButtonProps) {
  const [hasCopied, setHasCopied] = useState(false);
  // ✅ STEP 1: Store the URL in state. Initialize it as an empty string.
  const [shareUrl, setShareUrl] = useState('');

  // ✅ STEP 2: Use an effect to set the URL only after the component mounts on the client.
  useEffect(() => {
    // This code will only run in the browser, where `window` is defined.
    const url = `${window.location.origin}/inquire/${preschoolIdentifier}`;
    setShareUrl(url);
  }, [preschoolIdentifier]); // Re-run if the identifier ever changes

  const copyToClipboard = () => {
    if (!shareUrl) return; // Guard against trying to copy an empty string

    navigator.clipboard.writeText(shareUrl).then(() => {
      setHasCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setHasCopied(false), 2000);
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Link2 className="mr-2 h-4 w-4" />
          Get Inquiry Form Link
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-2">
          <p className="text-sm font-medium">Share this link</p>
          <p className="text-sm text-muted-foreground">
            Anyone with this link can submit an inquiry to your school.
          </p>
          <div className="flex items-center space-x-2 pt-2">
            {/* ✅ The input now reads from the state variable */}
            <Input value={shareUrl} readOnly className="h-8 flex-1" placeholder="Loading link..." />
            <Button size="icon" className="h-8 w-8" onClick={copyToClipboard}>
              {hasCopied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}