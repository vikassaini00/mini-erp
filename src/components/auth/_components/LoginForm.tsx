'use client';

import { useFormStatus } from 'react-dom';
import ReCAPTCHA from "react-google-recaptcha";
import React, { useState, useId, useEffect } from 'react'; // Added useEffect for logging
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, KeyRound, LogIn, Loader2, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';

// LoginButton component remains the same
function LoginButton() {
  const { pending } = useFormStatus();
  // Log the pending state of the form submission
  console.log('[LoginButton] Pending state:', pending);
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Logging in...</>) : (<><LogIn className="mr-2 h-4 w-4" /> Login</>)}
    </Button>
  );
}

interface LoginFormProps {
  recaptchaRef: React.RefObject<ReCAPTCHA>;
}

export function LoginForm({ recaptchaRef }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const instanceId = useId();

  // Log when the component first mounts
  useEffect(() => {
    console.log('[LoginForm] Component has mounted. Instance ID:', instanceId);
    // Log the site key to ensure it's loaded from environment variables
    console.log('[LoginForm] ReCAPTCHA Site Key:', process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? 'Loaded' : 'MISSING!');
  }, [instanceId]);

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor={`email-${instanceId}`}>Email</Label>
        <div className="relative">
          <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          {/* Your id and name attributes are already correctly set here */}
          <Input id={`email-${instanceId}`} type="email" name="email" placeholder="you@example.com" required className="pl-8" />
        </div>
      </div>
      <div className="grid gap-2">
        <div className="flex items-center">
          <Label htmlFor={`password-${instanceId}`}>Password</Label>
          <Link href="/forgot-password" className="ml-auto inline-block text-xs underline hover:text-primary">
            Forgot your password?
          </Link>
        </div>
        <div className="relative">
          <KeyRound className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          {/* Your id and name attributes are also correctly set here */}
          <Input 
            id={`password-${instanceId}`} 
            type={showPassword ? "text" : "password"}
            name="password" 
            required 
            className="pl-8" 
          />
          <Button 
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={() => {
              // Log when the user toggles password visibility
              console.log('[LoginForm] Toggling password visibility.');
              setShowPassword(prev => !prev);
            }}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      
      <div className="flex justify-center">
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
          // Add console logs to the reCAPTCHA lifecycle methods for debugging
          onChange={(token) => {
            console.log('[ReCAPTCHA] Challenge successful (onChange). Token received:', !!token);
          }}
          onErrored={() => {
            console.error('[ReCAPTCHA] Challenge failed (onErrored).');
          }}
          onExpired={() => {
            console.warn('[ReCAPTCHA] Challenge expired (onExpired). User needs to solve it again.');
          }}
        />
      </div>
      
      <LoginButton />
    </>
  );
}