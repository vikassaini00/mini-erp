'use client';

import dynamic from 'next/dynamic';
import React, { useState, useId, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import type ReCAPTCHA from "react-google-recaptcha";

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, KeyRound, LogIn, Loader2, Eye, EyeOff } from 'lucide-react';

// ✅ THE FIX (Part 1):
// Dynamically import our NEW `ForwardedReCAPTCHA` wrapper component.
const DynamicReCAPTCHA = dynamic(() => import('./ForwardedReCAPTCHA'), {
  ssr: false,
  loading: () => <div className="h-[78px] w-[304px] flex items-center justify-center bg-gray-100 rounded-md text-sm text-gray-500">Loading Security Check...</div>
});


function LoginButton() {
  const { pending } = useFormStatus();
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

  useEffect(() => {
    console.log('[LoginForm] Component has mounted. Instance ID:', instanceId);
    console.log('[LoginForm] ReCAPTCHA Site Key:', process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ? 'Loaded' : 'MISSING!');
  }, [instanceId]);

  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor={`email-${instanceId}`}>Email</Label>
        <div className="relative">
          <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input id={`email-${instanceId}`} type="email" name="email" placeholder="you@example.com" required className="pl-8" autoComplete="email" />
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
          <Input 
            id={`password-${instanceId}`} 
            type={showPassword ? "text" : "password"}
            name="password" 
            required 
            className="pl-8" 
            autoComplete="current-password"
          />
          <Button 
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={() => setShowPassword(prev => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>
      
      <div className="flex justify-center">
        {/* ✅ THE FIX (Part 2):
            We now render our dynamically imported wrapper. Because it uses
            `forwardRef`, TypeScript understands that passing a `ref` prop is valid,
            and the error is resolved permanently and safely. */}
        <DynamicReCAPTCHA
          ref={recaptchaRef}
          sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
          onChange={(token) => console.log('[ReCAPTCHA] Challenge successful. Token:', !!token)}
          onErrored={() => console.error('[ReCAPTCHA] Challenge failed.')}
          onExpired={() => console.warn('[ReCAPTCHA] Challenge expired.')}
        />
      </div>
      
      <LoginButton />
    </>
  );
}