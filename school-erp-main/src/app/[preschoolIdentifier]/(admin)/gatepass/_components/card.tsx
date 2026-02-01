// CREATE NEW FILE AT: src/app/[preschoolIdentifier]/(admin)/gatepass/_components/card.tsx

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, User, Phone, FileText } from 'lucide-react';
import { GatePassActions } from './actions';
import type { GatePassForAdmin } from '@/lib/types/gatePassTypes';
import { useState } from 'react';
interface GatePassCardProps {
  pass: GatePassForAdmin;
  preschoolId: string;
}

export function GatePassCard({ pass, preschoolId }: GatePassCardProps) {
  const isDelegated = pass.pass_type === 'DELEGATED_PICKUP';

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg">{pass.student.first_name} {pass.student.last_name}</CardTitle>
            <Badge variant={isDelegated ? "secondary" : "outline"}>
                {isDelegated ? "Delegated Pickup" : "Early Departure"}
            </Badge>
        </div>
        <CardDescription>
          Requested by: {pass.parent.first_name} {pass.parent.last_name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center gap-2"><FileText className="w-4 h-4 text-gray-500" /> <strong>Purpose:</strong> {pass.purpose}</div>
        <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-500" /> <strong>Valid From:</strong> {new Date(pass.valid_from).toLocaleString()}</div>
        {isDelegated && (
            <div className="p-3 border bg-muted rounded-md space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                    <User className="w-4 h-4 text-blue-600" /> Delegated To: {pass.delegated_to_name}
                </div>
                <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-600" /> Phone: {pass.delegated_to_phone}
                </div>
            </div>
        )}
      </CardContent>
      {pass.status === 'Pending' && (
        <CardFooter>
          <GatePassActions pass={pass} preschoolId={preschoolId} />
        </CardFooter>
      )}
    </Card>
  );
}
