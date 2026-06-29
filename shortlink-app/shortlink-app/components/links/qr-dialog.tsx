"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QRCodeDisplay } from "./qr-code";

interface QRDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  slug: string;
}

export function QRDialog({ open, onOpenChange, url, slug }: QRDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <DialogTitle>QR Code — /{slug}</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center py-2">
          <QRCodeDisplay url={url} size={220} />
        </div>
        <p className="text-xs text-center text-muted-foreground break-all">{url}</p>
      </DialogContent>
    </Dialog>
  );
}
