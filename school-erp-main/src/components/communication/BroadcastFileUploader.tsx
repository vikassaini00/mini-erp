"use client";

import { useState } from "react";
import { UploadCloud, FileText, Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabaseBrowser } from "@/lib/supabase/browser";

interface BroadcastFileUploaderProps {
  onUploadComplete: (fileUrl: string, fileName: string) => void;
  uploadedFile?: { url: string; name: string };
  onRemoveFile?: () => void;
}

export function BroadcastFileUploader({
  onUploadComplete,
  uploadedFile,
  onRemoveFile,
}: BroadcastFileUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const filePath = `broadcasts/${Date.now()}_${file.name}`;
    const { error } = await supabaseBrowser.storage
      .from("documents")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      toast.error("File upload failed", { description: error.message });
      setUploading(false);
      return;
    }

    const { data: publicUrlData } = supabaseBrowser.storage
      .from("documents")
      .getPublicUrl(filePath);

    if (publicUrlData?.publicUrl) {
      onUploadComplete(publicUrlData.publicUrl, file.name);
      toast.success("File uploaded successfully.");
    }

    setUploading(false);
  };

  return (
    <div className="space-y-2">
      {uploadedFile ? (
        <div className="flex items-center justify-between bg-muted/50 rounded px-3 py-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            <a
              href={uploadedFile.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm underline text-primary"
            >
              {uploadedFile.name}
            </a>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={onRemoveFile}
            className="text-destructive"
          >
            <Trash className="w-4 h-4" />
          </Button>
        </div>
      ) : (
        <>
          <label className="flex items-center gap-2 text-sm font-medium">
            <UploadCloud className="w-4 h-4" />
            Attach a file
          </label>
          <Input
            type="file"
            onChange={handleUpload}
            disabled={uploading}
            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
          />
        </>
      )}
    </div>
  );
}
