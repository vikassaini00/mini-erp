"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Save, Loader2, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
// import { updatePlatformSettingsAction } from "@/lib/actions/superadminSettingsActions";

export interface PlatformSettingItem {
  setting_id: string;
  setting_key: string;
  setting_value: string;
  description?: string | null;
  value_type: "string" | "boolean" | "number" | "json";
  is_editable_by_superadmin: boolean;
}

interface PlatformSettingsClientPageProps {
  settings: PlatformSettingItem[];
}

export default function PlatformSettingsClientPage({
  settings: initialSettings,
}: PlatformSettingsClientPageProps) {
  const [settings, setSettings] = useState<PlatformSettingItem[]>(initialSettings);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleChange = (key: string, value: string | boolean) => {
    setSettings((prev) =>
      prev.map((s) =>
        s.setting_key === key ? { ...s, setting_value: String(value) } : s
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const settingsToUpdate = settings
        .filter((s) => s.is_editable_by_superadmin)
        .map((s) => {
          let parsedValue: string | number | boolean | object = s.setting_value;

          if (s.value_type === "boolean") {
            parsedValue = String(s.setting_value).toLowerCase() === "true";
          } else if (s.value_type === "number") {
            parsedValue = parseFloat(s.setting_value);
            if (isNaN(parsedValue)) {
              throw new Error(`Invalid number for setting: ${s.setting_key}`);
            }
          } else if (s.value_type === "json") {
            try {
              parsedValue = JSON.parse(s.setting_value);
            } catch {
              throw new Error(`Invalid JSON for setting: ${s.setting_key}`);
            }
          }

          return { key: s.setting_key, value: parsedValue };
        });

      console.log("Submitting platform settings:", settingsToUpdate);

      // --- Simulated Server Action ---
      await new Promise((resolve) => setTimeout(resolve, 1500));
      if (Math.random() > 0.9) {
        throw new Error("Simulated: Server update failed.");
      }

      setSuccessMessage("Platform settings updated successfully! (Simulated)");
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {  
      setError("Unexpected error during update.");
    }
  }

    setIsLoading(false);
    setTimeout(() => {
      setSuccessMessage(null);
      setError(null);
    }, 5000);
  };

  const renderSettingInput = (setting: PlatformSettingItem) => {
    if (!setting.is_editable_by_superadmin) {
      return (
        <p className="text-sm text-muted-foreground mt-1 py-2">
          {String(setting.setting_value)} (Read-only)
        </p>
      );
    }

    switch (setting.value_type) {
      case "boolean":
        return (
          <Switch
            checked={String(setting.setting_value).toLowerCase() === "true"}
            onCheckedChange={(checked) => handleChange(setting.setting_key, checked)}
            disabled={isLoading}
            className="mt-1"
          />
        );
      case "number":
        return (
          <Input
            type="number"
            value={setting.setting_value}
            onChange={(e) => handleChange(setting.setting_key, e.target.value)}
            disabled={isLoading}
            className="mt-1"
          />
        );
      case "json":
        return (
          <Textarea
            value={setting.setting_value}
            onChange={(e) => handleChange(setting.setting_key, e.target.value)}
            rows={5}
            className="font-mono text-sm mt-1"
            disabled={isLoading}
            placeholder={`Enter valid JSON for ${setting.setting_key}`}
          />
        );
      case "string":
      default:
        return (
          <Input
            type="text"
            value={setting.setting_value}
            onChange={(e) => handleChange(setting.setting_key, e.target.value)}
            disabled={isLoading}
            className="mt-1"
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Platform Settings</h1>
          <p className="text-muted-foreground">
            Configure global settings for the Early Explorer platform.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
          <CardDescription>
            Modify system-wide parameters. Be careful with these settings.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {settings.map((setting) => (
            <div key={setting.setting_key}>
              <Label htmlFor={setting.setting_key} className="font-medium">
                {setting.description ||
                  setting.setting_key
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (c) => c.toUpperCase())}
                {!setting.is_editable_by_superadmin && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    Read-only
                  </Badge>
                )}
              </Label>
              {setting.description && setting.is_editable_by_superadmin && (
                <p className="text-xs text-muted-foreground">{setting.description}</p>
              )}
              {renderSettingInput(setting)}
            </div>
          ))}
        </CardContent>
        <CardFooter className="border-t pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            {error && (
              <p className="text-sm text-destructive flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                {error}
              </p>
            )}
            {successMessage && (
              <p className="text-sm text-green-600 dark:text-green-400">
                {successMessage}
              </p>
            )}
          </div>
          <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save All Settings
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
