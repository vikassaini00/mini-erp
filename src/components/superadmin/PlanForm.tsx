"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Save, X, Loader2 } from "lucide-react";

export interface PlanFormData {
  plan_id?: string;
  name: string;
  description: string;
  price_monthly: string;
  price_yearly: string;
  max_students: string;
  max_staff: string;
  features_json: string;
  is_active: boolean;
  display_order: string;
}

interface PlanFormProps {
  initialData?: PlanFormData;
}

const defaultInitialData: PlanFormData = {
  name: "",
  description: "",
  price_monthly: "0.00",
  price_yearly: "0.00",
  max_students: "",
  max_staff: "",
  features_json: JSON.stringify({}, null, 2),
  is_active: true,
  display_order: "0",
};

export default function PlanForm({ initialData = defaultInitialData }: PlanFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<PlanFormData>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!initialData.plan_id;

  useEffect(() => {
    if (initialData && initialData.plan_id) {
      setFormData(initialData);
    } else {
      setFormData(defaultInitialData);
    }
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({ ...prev, is_active: checked }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    let parsedFeaturesJson: unknown = {};
    try {
      parsedFeaturesJson = formData.features_json.trim()
        ? JSON.parse(formData.features_json)
        : {};
    } catch {
      setError("Invalid JSON format for Features. Please correct it.");
      setIsLoading(false);
      return;
    }

    const payload = {
      ...formData,
      price_monthly: formData.price_monthly.trim()
        ? parseFloat(formData.price_monthly)
        : null,
      price_yearly: formData.price_yearly.trim()
        ? parseFloat(formData.price_yearly)
        : null,
      max_students: formData.max_students.trim()
        ? parseInt(formData.max_students)
        : null,
      max_staff: formData.max_staff.trim() ? parseInt(formData.max_staff) : null,
      features_json: parsedFeaturesJson,
      display_order: parseInt(formData.display_order) || 0,
    };

    console.log("Submitting plan data to server action:", payload);

    // Simulate server processing delay and error
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (Math.random() > 0.9) {
      setError("Simulated: A random error occurred on the server!");
    } else {
      router.push("/(superadmin)/plans");
      alert(
        `Simulated: Plan "${formData.name}" ${isEditing ? "updated" : "created"}!`
      );
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>
            {isEditing ? "Edit Subscription Plan" : "Create New Subscription Plan"}
          </CardTitle>
          <CardDescription>
            {isEditing
              ? `Modifying plan details for: ${initialData.name}`
              : "Define a new service tier for preschools."}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          {/* Column 1 */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="mb-1 block">
                Plan Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <Label htmlFor="description" className="mb-1 block">
                Description
              </Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                disabled={isLoading}
              />
            </div>
            <div className="flex items-center space-x-2 pt-2">
              <Switch
                id="is_active"
                name="is_active"
                checked={formData.is_active}
                onCheckedChange={handleSwitchChange}
                disabled={isLoading}
              />
              <Label htmlFor="is_active" className="cursor-pointer">
                Plan is Active for New Subscriptions
              </Label>
            </div>
            <div>
              <Label htmlFor="display_order" className="mb-1 block">
                Display Order (e.g., 0, 10, 20)
              </Label>
              <Input
                id="display_order"
                name="display_order"
                type="number"
                placeholder="Lower numbers appear first"
                value={formData.display_order}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Column 2 */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="price_monthly" className="mb-1 block">
                  Monthly Price ($)
                </Label>
                <Input
                  id="price_monthly"
                  name="price_monthly"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 29.99"
                  value={formData.price_monthly}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label htmlFor="price_yearly" className="mb-1 block">
                  Yearly Price ($)
                </Label>
                <Input
                  id="price_yearly"
                  name="price_yearly"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 299.00"
                  value={formData.price_yearly}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="max_students" className="mb-1 block">
                  Max Students
                </Label>
                <Input
                  id="max_students"
                  name="max_students"
                  type="number"
                  placeholder="Empty for unlimited"
                  value={formData.max_students}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label htmlFor="max_staff" className="mb-1 block">
                  Max Staff
                </Label>
                <Input
                  id="max_staff"
                  name="max_staff"
                  type="number"
                  placeholder="Empty for unlimited"
                  value={formData.max_staff}
                  onChange={handleChange}
                  disabled={isLoading}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="features_json" className="mb-1 block">
                Features (JSON format)
              </Label>
              <Textarea
                id="features_json"
                name="features_json"
                value={formData.features_json}
                onChange={handleChange}
                rows={6}
                placeholder={`Example: {\n  "reports": true,\n  "max_classes": 10,\n  "custom_branding": false\n}`}
                className="font-mono text-sm"
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Define features as key-value pairs. Values can be boolean, number, or string.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          {error && (
            <p className="text-sm text-destructive text-center sm:text-left">{error}</p>
          )}
          <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {isEditing ? "Save Changes to Plan" : "Create Subscription Plan"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
