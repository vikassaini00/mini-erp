"use client";

import { useForm } from "react-hook-form";
import { createAdHocFeeDueAction } from "@/lib/actions/fees";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AdHocFeeFormProps {
  preschoolId: string;
  studentId: string;
  feeTypes: { fee_type_id: string; name: string }[];
}

type AdHocFeeFormValues = {
  feeTypeId: string;
  description: string;
  amount: number;
  dueDate: string;
};

export function AdHocFeeForm({ preschoolId, studentId, feeTypes }: AdHocFeeFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AdHocFeeFormValues>({
    defaultValues: {
      feeTypeId: feeTypes[0]?.fee_type_id || "",
      description: "",
      amount: 0,
      dueDate: new Date().toISOString().split('T')[0]
    }
  });

  const onSubmit = async (data: AdHocFeeFormValues) => {
    const result = await createAdHocFeeDueAction(preschoolId, {
      studentId,
      feeTypeId: data.feeTypeId,
      description: data.description,
      amount: parseFloat(String(data.amount)),
      dueDate: data.dueDate
    });

    if (result.success) {
      // Handle success
    } else {
      // Handle error
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Fee Type</label>
        <select
          {...register("feeTypeId", { required: true })}
          className="w-full p-2 border rounded"
        >
          {feeTypes.map(type => (
            <option key={type.fee_type_id} value={type.fee_type_id}>
              {type.name}
            </option>
          ))}
        </select>
        {errors.feeTypeId && <p className="text-red-500 text-sm">Fee type is required</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <Input
          {...register("description", { required: true })}
          placeholder="Reason for this fee"
        />
        {errors.description && <p className="text-red-500 text-sm">Description is required</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Amount</label>
        <Input
          type="number"
          step="0.01"
          {...register("amount", { required: true, min: 0.01 })}
        />
        {errors.amount && <p className="text-red-500 text-sm">Valid amount required</p>}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Due Date</label>
        <Input
          type="date"
          {...register("dueDate", { required: true })}
        />
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting ? "Adding..." : "Add Fee"}
      </Button>
    </form>
  );
}
