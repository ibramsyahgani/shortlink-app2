"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Link } from "@/types";

interface LinkFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  link?: Link | null;
  onSuccess: () => void;
}

interface FormErrors {
  originalUrl?: string;
  slug?: string;
}

export function LinkFormDialog({
  open,
  onOpenChange,
  link,
  onSuccess,
}: LinkFormDialogProps) {
  const isEditing = Boolean(link);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState({
    originalUrl: link?.originalUrl ?? "",
    slug: link?.slug ?? "",
    status: link?.status ?? "active",
  });

  // Reset form when dialog opens/closes
  const handleOpenChange = (val: boolean) => {
    if (!val) {
      setErrors({});
      setForm({
        originalUrl: link?.originalUrl ?? "",
        slug: link?.slug ?? "",
        status: link?.status ?? "active",
      });
    }
    onOpenChange(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const url = isEditing ? `/api/links/${link!.id}` : "/api/links";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.details) {
          setErrors(
            Object.fromEntries(
              Object.entries(data.details).map(([k, v]) => [
                k,
                (v as string[])[0],
              ])
            )
          );
        }
        toast.error(data.error ?? "Something went wrong");
        return;
      }

      toast.success(isEditing ? "Link updated" : "Link created");
      onSuccess();
      handleOpenChange(false);
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Link" : "Create Short Link"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Original URL */}
          <div className="space-y-1.5">
            <Label htmlFor="originalUrl">
              Original URL <span className="text-destructive">*</span>
            </Label>
            <Input
              id="originalUrl"
              type="url"
              placeholder="https://example.com/very/long/url"
              value={form.originalUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, originalUrl: e.target.value }))
              }
              className={errors.originalUrl ? "border-destructive" : ""}
            />
            {errors.originalUrl && (
              <p className="text-xs text-destructive">{errors.originalUrl}</p>
            )}
          </div>

          {/* Slug */}
          <div className="space-y-1.5">
            <Label htmlFor="slug">
              Custom Slug{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground shrink-0">
                {process.env.NEXT_PUBLIC_BASE_URL ?? "https://yourdomain.com"}/
              </span>
              <Input
                id="slug"
                placeholder="my-link"
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: e.target.value }))
                }
                className={errors.slug ? "border-destructive" : ""}
              />
            </div>
            {errors.slug ? (
              <p className="text-xs text-destructive">{errors.slug}</p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Leave blank to auto-generate. Only a–z, A–Z, 0–9, and hyphens allowed.
              </p>
            )}
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select
              value={form.status}
              onValueChange={(v) =>
                setForm((f) => ({ ...f, status: v as "active" | "inactive" }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
