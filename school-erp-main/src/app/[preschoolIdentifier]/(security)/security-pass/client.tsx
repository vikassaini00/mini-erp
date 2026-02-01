// REPLACE THIS FILE: src/app/[preschoolIdentifier]/(security)/security-pass/client.tsx

'use client';

import { useEffect, useState, useTransition, useRef } from 'react';
import { Html5Qrcode, type QrcodeSuccessCallback, type QrcodeErrorCallback, type Html5QrcodeResult } from 'html5-qrcode';
import { getGatePassForVerification } from '@/lib/actions/gate-pass/getGatePassForVerification';
import { markPassAsUsed } from '@/lib/actions/gate-pass/markPassAsUsed';
import type { VerificationData } from '@/lib/types/gatePassTypes';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, CheckCircle, User, Phone, School, Loader2, Camera, CameraOff } from 'lucide-react';
import { toast } from 'sonner';

type ScannerState = 'idle' | 'starting' | 'scanning' | 'verifying' | 'success' | 'error';

export function GateScannerClient() {
  const [scannerState, setScannerState] = useState<ScannerState>('idle');
  const [verificationData, setVerificationData] = useState<VerificationData | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isMarkingUsed, startMarkingUsed] = useTransition();

  const scannerRef = useRef<Html5Qrcode | null>(null);

  // ✅ THE FIX: This useEffect is dedicated solely to cleaning up the scanner
  // when the component is unmounted. This prevents React from trying to remove
  // a DOM node that the scanner library has already removed.
  useEffect(() => {
    // We get a handle to the scanner instance from the ref.
    const scanner = scannerRef.current;
    
    // This return function is the cleanup function.
    return () => {
      if (scanner && scanner.isScanning) {
        scanner.stop()
          .then(() => console.log("QR Code scanner stopped on component unmount."))
          .catch((err) => console.error("Failed to stop scanner cleanly during unmount:", err));
      }
    };
  }, []); // The empty dependency array [] ensures this runs only once on mount.

  const startScanner = async () => {
    setScannerState('starting');
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader');
      }
      const qrCodeScanner = scannerRef.current;
      
      const onScanSuccess: QrcodeSuccessCallback = (decodedText, decodedResult) => {
        if (qrCodeScanner.isScanning) {
            qrCodeScanner.pause(true);
            setScannerState('verifying');
            processScannedData(decodedText);
        }
      };

      const onScanError: QrcodeErrorCallback = (_errorMessage) => { /* ignore scan errors */ };

      await qrCodeScanner.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 250 } }, onScanSuccess, onScanError);
      setScannerState('scanning');
    } catch (err: any) {
      console.error("Failed to start camera:", err);
      setErrorMessage(err.message || "Could not start camera. Check permissions.");
      setScannerState('error');
    }
  };
  
  const stopScanner = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current.stop().catch(err => console.error("Failed to stop scanner on button click:", err));
    }
    setScannerState('idle');
  };

  const processScannedData = async (passId: string) => {
      const result = await getGatePassForVerification(passId);
      if (result.success && result.data) {
        setVerificationData(result.data);
        setScannerState('success');
      } else {
        setErrorMessage(result.error || 'Invalid or Unapproved Pass');
        setScannerState('error');
      }
  };

  const handleMarkAsUsed = () => {
    if (!verificationData) return;
    
    startMarkingUsed(async () => {
      const result = await markPassAsUsed(verificationData.id);
      if (result.success) {
        toast.success(`${verificationData.student_name} marked as picked up.`);
        resetScannerFlow();
      } else {
        toast.error(result.error || "Failed to update pass status.");
        setErrorMessage(result.error || "Failed to update pass status.");
        setScannerState('error');
      }
    });
  };

  const resetScannerFlow = () => {
    stopScanner();
    setVerificationData(null);
    setErrorMessage('');
  };

  // The JSX rendering logic is correct and does not need to be changed.
  switch(scannerState) {
    case 'error':
      return (
        <div className='text-center space-y-4'>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Verification Failed</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
          <Button onClick={resetScannerFlow}>Scan Again</Button>
        </div>
      );

    case 'success':
      if (!verificationData) return null;
      return (
        <div className="space-y-4 text-center">
          <Alert className="border-green-500 text-green-700">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertTitle className="text-green-800 font-bold">Pass Approved & Valid!</AlertTitle>
          </Alert>
          <Image 
            src={verificationData.student_photo_url || '/default-avatar.png'} 
            alt={verificationData.student_name}
            width={128} height={128}
            className="rounded-full mx-auto border-4 border-green-500 shadow-lg"
          />
          <h3 className="text-xl font-bold">{verificationData.student_name}</h3>
          <p className="text-sm text-muted-foreground"><School className="inline w-4 h-4 mr-1"/> {verificationData.class_name}</p>
          <div className="text-left p-4 border rounded-md bg-muted">
            <p className="font-semibold mb-2">Pickup Authorized For:</p>
            <p className="flex items-center gap-2"><User className="w-4 h-4"/> {verificationData.pickup_person_name}</p>
            {verificationData.pickup_person_phone && (
              <p className="flex items-center gap-2 text-sm"><Phone className="w-4 h-4"/> {verificationData.pickup_person_phone}</p>
            )}
          </div>
          <Button onClick={handleMarkAsUsed} disabled={isMarkingUsed} size="lg" className="w-full">
            {isMarkingUsed ? <Loader2 className="animate-spin mr-2"/> : <CheckCircle className="mr-2"/>}
            Confirm Pickup & Finalize
          </Button>
          <Button onClick={resetScannerFlow} variant="outline" className="w-full">Cancel</Button>
        </div>
      );

    default:
      return (
        <div className="text-center space-y-4">
          <div id="qr-reader" className="w-full h-64 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
            {scannerState === 'idle' && <Camera className="w-16 h-16 text-slate-300" />}
            {scannerState === 'starting' && <Loader2 className="w-12 h-12 animate-spin text-primary"/>}
            {scannerState === 'verifying' && (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-12 h-12 animate-spin text-primary"/>
                <p className="text-sm text-muted-foreground">Verifying Pass...</p>
              </div>
            )}
          </div>
          
          {scannerState === 'scanning' ? (
            <Button onClick={stopScanner} variant="destructive" className="w-full">
              <CameraOff className="w-4 h-4 mr-2" />
              Stop Scanner
            </Button>
          ) : (
            <Button onClick={startScanner} size="lg" className="w-full" disabled={scannerState !== 'idle'}>
              <Camera className="w-4 h-4 mr-2" />
              Start Camera
            </Button>
          )}
        </div>
      );
  }
}