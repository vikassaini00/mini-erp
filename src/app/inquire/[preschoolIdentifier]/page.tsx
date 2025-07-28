import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { PublicInquiryForm } from './_components/public-inquiry-form';
import Image from 'next/image';

// Fetch public-safe preschool info
async function getPreschoolInfo(identifier: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('preschool')
    .select('preschool_id, name, logo_url')
    .eq('identifier', identifier)
    .single();

  if (error) return null;
  return data;
}

export default async function PublicInquiryPage({ params }: { params:Promise< { preschoolIdentifier: string }>}) {
  const { preschoolIdentifier } = await params;
  const preschoolInfo = await getPreschoolInfo(preschoolIdentifier);

  if (!preschoolInfo) {
    return notFound();
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          {preschoolInfo.logo_url && (
            <Image 
              src={preschoolInfo.logo_url} 
              alt={`${preschoolInfo.name} Logo`}
              width={80}
              height={80}
              className="mx-auto rounded-full object-contain mb-4"
            />
          )}
          <h1 className="text-2xl font-bold">Inquire at {preschoolInfo.name}</h1>
          <p className="text-muted-foreground">Fill out the form below and our admission team will get in touch with you.</p>
        </div>
        
        {/* Pass the necessary IDs to the client form */}
        <PublicInquiryForm 
          preschoolId={preschoolInfo.preschool_id}
        />
      </div>
    </main>
  );
}