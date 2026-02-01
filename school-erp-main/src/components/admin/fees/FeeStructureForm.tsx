"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Save, Loader2, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { createFeeStructureAction, updateFeeStructureAction } from "@/lib/actions/fees";

// ✅ Import all necessary types from your single source of truth
import type {
  FeeStructureFormData,
  FeeStructureItemData,
  FeeTypeOption,
  ClassOption,
  AcademicYearOption
} from "@/lib/types/feeTypes";

const defaultItem: Omit<FeeStructureItemData, 'id'> = { fee_type_id: "", amount: 0 };

interface FeeStructureFormProps {
  preschoolId: string;
  initialData?: Partial<FeeStructureFormData>;
  feeTypes: FeeTypeOption[];
  classes: ClassOption[];
  academicYears: AcademicYearOption[];
}

export default function FeeStructureForm({ preschoolId, initialData, feeTypes, classes, academicYears }: FeeStructureFormProps) {
  const router = useRouter();
  
  // Initialize state correctly, ensuring `items` have numeric amounts
  const [formData, setFormData] = useState<FeeStructureFormData>({
    preschool_id: preschoolId,
    name: initialData?.name || "",
    description: initialData?.description || "",
    academic_year_id: initialData?.academic_year_id || null,
    is_active: initialData?.is_active ?? true,
    items: initialData?.items?.map(item => ({ 
      ...item, 
      id: item.id || crypto.randomUUID(),
      amount: Number(item.amount) // Ensure amount is a number in state
    })) || [{ ...defaultItem, id: crypto.randomUUID() }],
    applied_class_ids: initialData?.applied_class_ids || [],
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const isEditing = !!initialData?.fee_structure_id;

  // --- Handlers ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  const handleSelectChange = (name: keyof Omit<FeeStructureFormData, 'items' | 'applied_class_ids'>, value: string | null) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  const handleSwitchChange = (checked: boolean) => {
    setFormData(prev => ({ ...prev, is_active: checked }));
  };

  const handleItemChange = (index: number, field: keyof FeeStructureItemData, value: string) => {
    const newItems = [...formData.items];
    const currentItem = newItems[index];
    
    // Convert amount to number before setting state
    const finalValue = field === 'amount' ? parseFloat(value) || 0 : value;
    
    newItems[index] = { ...currentItem, [field]: finalValue };
    setFormData(prev => ({ ...prev, items: newItems }));
  };
  const addItem = () => {
    setFormData(prev => ({ ...prev, items: [...prev.items, { ...defaultItem, id: crypto.randomUUID() }] }));
  };
  const removeItem = (index: number) => {
    if (formData.items.length <= 1) {
      toast.error("A fee structure must have at least one item.");
      return;
    }
    setFormData(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }));
  };

  const handleClassToggle = (classId: string) => {
    setFormData(prev => {
      const newAppliedClassIds = prev.applied_class_ids.includes(classId)
        ? prev.applied_class_ids.filter(id => id !== classId)
        : [...prev.applied_class_ids, classId];
      return { ...prev, applied_class_ids: newAppliedClassIds };
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    // Client-side validation
    if (!formData.name.trim()) {
        toast.error("Structure Name is required."); setIsLoading(false); return;
    }
    if (formData.items.some(item => !item.fee_type_id || item.amount <= 0)) {
        toast.error("All fee items must have a type and a positive amount."); setIsLoading(false); return;
    }
    if (formData.applied_class_ids.length === 0) {
        toast.error("Please apply this structure to at least one class."); setIsLoading(false); return;
    }

    try {
       let result: { success: boolean; error?: string };
       if (isEditing && initialData?.fee_structure_id) {
         result = await updateFeeStructureAction(preschoolId, initialData.fee_structure_id, formData);
       } else {
         result = await createFeeStructureAction(formData);
       }
       if (result.success) {
         toast.success(`Fee structure ${isEditing ? 'updated' : 'created'}!`);
         router.push(`/${preschoolId}/fees/structures`); // Corrected path
       } else {
        toast.error("Submission failed", { description: result.error });
       }
     } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error("An error occurred", { description: message });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit Fee Structure" : "Create New Fee Structure"}</CardTitle>
          <CardDescription>Define the components, amounts, and applicability of this fee structure.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label htmlFor="name">Structure Name <span className="text-destructive">*</span></Label><Input id="name" name="name" value={formData.name} onChange={handleInputChange} required /></div>
            <div>
              <Label htmlFor="academic_year_id">Academic Year (Optional)</Label>
              <Select name="academic_year_id" value={formData.academic_year_id || ""} onValueChange={(v) => handleSelectChange("academic_year_id", v === "none" ? null : v)}>
                <SelectTrigger><SelectValue placeholder="Select academic year..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (Applicable Always)</SelectItem>
                  {academicYears.map(ay => <SelectItem key={ay.academic_year_id} value={ay.academic_year_id}>{ay.year_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div><Label htmlFor="description">Description</Label><Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} rows={2} /></div>
          <div className="flex items-center space-x-2 pt-2"><Switch id="is_active" checked={formData.is_active} onCheckedChange={handleSwitchChange} /><Label htmlFor="is_active">Active</Label></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Fee Items</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {formData.items.map((item, index) => (
              <div key={item.id} className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_auto] gap-3 p-3 border rounded-md items-end">
                <div>
                  <Label>Fee Type <span className="text-destructive">*</span></Label>
                  <Select value={item.fee_type_id} onValueChange={(v) => handleItemChange(index, "fee_type_id", v)} required>
                    <SelectTrigger><SelectValue placeholder="Select fee type..."/></SelectTrigger>
                    <SelectContent>{feeTypes.map(ft => <SelectItem key={ft.fee_type_id} value={ft.fee_type_id}>{ft.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Amount (₹) <span className="text-destructive">*</span></Label>
                  <Input type="number" step="0.01" value={item.amount} onChange={(e) => handleItemChange(index, "amount", e.target.value)} required />
                </div>
                <Button type="button" variant="outline" size="icon" onClick={() => removeItem(index)} disabled={formData.items.length <= 1}><Trash2 className="h-4 w-4"/></Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addItem} className="mt-4"><PlusCircle className="mr-2 h-4 w-4"/>Add Fee Item</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Apply to Classes <span className="text-destructive">*</span></CardTitle><CardDescription>Select which classes this fee structure applies to.</CardDescription></CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {classes.map(cls => (
            <div key={cls.class_id} className="flex items-center space-x-2 p-2 border rounded-md hover:bg-muted/50">
              <Checkbox id={`class-apply-${cls.class_id}`} checked={formData.applied_class_ids.includes(cls.class_id)} onCheckedChange={() => handleClassToggle(cls.class_id)} />
              <Label htmlFor={`class-apply-${cls.class_id}`} className="font-normal cursor-pointer text-sm">{cls.name}</Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>Cancel</Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          {isEditing ? "Save Changes" : "Create Fee Structure"}
        </Button>
      </div>
    </form>
  );
}