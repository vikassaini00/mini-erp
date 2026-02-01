// REPLACE THIS FILE: src/components/gatepass/GatePassDetailCard.tsx

'use client';

import { useRef, useCallback, useState, useEffect } from 'react';
import { toPng } from 'html-to-image';
import QRCode from 'react-qr-code';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Download, User, Phone, School, Calendar, AlertCircle } from 'lucide-react';
import type { GatePassWithDetails } from '@/lib/types/gatePassTypes';

// Configuration for the QR code's visibility in minutes.
const PASS_EXPIRY_MINUTES = 120; // 2 hours

// A simple helper for consistent date formatting
const formatDate = (dateString: string | null) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

interface GatePassDetailCardProps {
  pass: GatePassWithDetails;
  schoolName: string;
  schoolLogoUrl?: string | null;
}

export function GatePassDetailCard({ pass, schoolName, schoolLogoUrl }: GatePassDetailCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExpired, setIsExpired] = useState(false);

  // This effect checks the pass's age every time it's rendered in the modal.
  useEffect(() => {
    const passCreationTime = new Date(pass.created_at!);
    const expiryTime = new Date(passCreationTime.getTime() + PASS_EXPIRY_MINUTES * 60 * 1000);
    setIsExpired(new Date() > expiryTime);
  }, [pass.created_at]); // Re-run this check if the pass prop changes.

  const onDownload = useCallback(() => {
    if (cardRef.current === null) {
      return;
    }
    toPng(cardRef.current, { cacheBust: true, backgroundColor: 'white' })
      .then((dataUrl) => {
        const link = document.createElement('a');
        const studentName = `${pass.student.first_name}-${pass.student.last_name}`;
        link.download = `gate-pass-${studentName}.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error('Failed to generate gate pass image', err);
      });
  }, [cardRef, pass]);

  const isDelegated = pass.pass_type === 'pickup';
  const pickupPerson = isDelegated ? pass.delegated_to_name : `${pass.parent.first_name} ${pass.parent.last_name}`;

  return (
    <div>
      {/* This is the element that will be converted to an image */}
      <div ref={cardRef} className="bg-background p-4 border rounded-lg">
        <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center gap-2">
                {schoolLogoUrl && <Avatar><AvatarImage src={schoolLogoUrl} alt={schoolName} /></Avatar>}
                <CardTitle className="text-xl">{schoolName}</CardTitle>
            </div>
          <CardDescription className="font-bold text-lg text-primary pt-2">GATE PASS</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4 items-center">
            <div className="col-span-1 flex flex-col items-center">
                <Avatar className="h-24 w-24 border-4 border-muted">
                    <AvatarImage src={pass.student.profile_image_url || '/default-avatar.png'} />
                    <AvatarFallback>{pass.student.first_name?.[0]}{pass.student.last_name?.[0]}</AvatarFallback>
                </Avatar>
                <p className="font-bold text-center mt-2">{pass.student.first_name} {pass.student.last_name}</p>
                <p className="text-sm text-muted-foreground">{pass.student.class?.name || 'N/A'}</p>
            </div>
            <div className="col-span-2 space-y-3">
                <div className="text-sm">
                    <p className="font-semibold text-muted-foreground">Purpose of Visit</p>
                    <p>{pass.purpose}</p>
                </div>
                <div className="text-sm">
                    <p className="font-semibold text-muted-foreground">Authorized Pickup By</p>
                    <p className="flex items-center gap-1"><User className="w-4 h-4" /> {pickupPerson}</p>
                    {isDelegated && pass.delegated_to_phone && <p className="flex items-center gap-1"><Phone className="w-4 h-4" /> {pass.delegated_to_phone}</p>}
                </div>
                 <div className="text-sm">
                    <p className="font-semibold text-muted-foreground">Date Issued</p>
                    <p className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {formatDate(pass.created_at)}</p>
                </div>
            </div>
        </CardContent>
        
        {/* Conditionally render the QR code OR the expired message */}
        {isExpired ? (
          <div className="mt-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Pass Expired</AlertTitle>
              <AlertDescription>
                For security, this QR code has expired because it is older than {PASS_EXPIRY_MINUTES / 60} hours.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <div className="mt-4 p-2 bg-white flex justify-center rounded-md">
            <QRCode value={pass.id} size={128} />
          </div>
        )}
      </div>
      
      {/* The download button is also only shown if the pass is not expired */}
      {!isExpired && (
        <Button onClick={onDownload} className="w-full mt-4">
          <Download className="mr-2 h-4 w-4" /> Download Pass
        </Button>
      )}
    </div>
  );
}