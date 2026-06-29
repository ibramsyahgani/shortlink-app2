"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ids: number[];
  onSuccess: () => void;
}

export function DeleteDialog({
  open,
  onOpenChange,
  ids,
  onSuccess,
}: DeleteDialogProps) {
  const [loading, setLoading] = useState(false);
  const isBulk = ids.length > 1;

  const handleDelete = async () => {
    setLoading(true);
    try {
      let res: Response;

      if (isBulk) {
        res = await fetch("/api/links", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids }),
        });
      } else {
        res = await fetch(`/api/links/${ids[0]}`, { method: "DELETE" });
      }

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.error ?? "Delete failed");
        return;
      }

      toast.success(
        isBulk ? `Deleted ${ids.length} links` : "Link deleted"
      );
      onSuccess();
      onOpenChange(false);
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-destructive" />
            Delete {isBulk ? `${ids.length} Links` : "Link"}
          </DialogTitle>
          <DialogDescription>
            {isBulk
              ? `This will permanently delete ${ids.length} selected links and all their analytics data. This cannot be undone.`
              : "This will permanently delete this link and all its analytics data. This cannot be undone."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
