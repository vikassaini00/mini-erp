// src/lib/utils/getNextTransferCertificateNumber.ts
'use server';

import { format } from 'date-fns';
import { createClient } from '@/lib/supabase/server';

export async function getNextTransferCertificateNumber(preschoolId: string): Promise<string> {
  const supabase = await createClient(); // use admin client to bypass RLS
  const currentYear = format(new Date(), 'yyyy');

  const { data, error } = await supabase
    .from('generated_certificates')
    .select('tc_number')
    .eq('preschool_id', preschoolId)
    .eq('certificate_type', 'transfer_certificate')
    .not('tc_number', 'is', null)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) {
    console.error('Error fetching last TC:', error.message);
    return `TC-${currentYear}-0001`;
  }

  const lastTC = data?.[0]?.tc_number;

  if (!lastTC) {
    return `TC-${currentYear}-0001`;
  }

  const match = lastTC.match(/TC-(\d{4})-(\d{4})/);
  if (!match || match[1] !== currentYear) {
    return `TC-${currentYear}-0001`;
  }

  const lastNumber = parseInt(match[2], 10);
  const nextNumber = lastNumber + 1;
  const padded = String(nextNumber).padStart(4, '0');

  return `TC-${currentYear}-${padded}`;
}
