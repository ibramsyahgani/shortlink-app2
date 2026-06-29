"use client";

import { useState, useCallback } from "react";
import { toast } from "sonner";
import {
  Copy, Edit, Trash2, QrCode, ExternalLink,
  ChevronUp, ChevronDown, MoreHorizontal, CheckCircle2, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LinkFormDialog } from "./link-form-dialog";
import { DeleteDialog } from "./delete-dialog";
import { QRDialog } from "./qr-dialog";
import { buildShortUrl, formatDateTime } from "@/lib/utils";
import type { Link } from "@/types";

interface LinksTableProps {
  links: Link[];
  loading: boolean;
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSort: (field: string) => void;
  selectedIds: number[];
  onSelectChange: (ids: number[]) => void;
  onRefresh: () => void;
}

function SortIcon({ field, active, order }: { field: string; active: boolean; order: "asc" | "desc" }) {
  if (!active) return <ChevronUp className="w-3 h-3 opacity-30" />;
  return order === "asc"
    ? <ChevronUp className="w-3 h-3 text-primary" />
    : <ChevronDown className="w-3 h-3 text-primary" />;
}

export function LinksTable({
  links, loading, sortBy, sortOrder, onSort,
  selectedIds, onSelectChange, onRefresh,
}: LinksTableProps) {
  const [editLink, setEditLink] = useState<Link | null>(null);
  const [deleteIds, setDeleteIds] = useState<number[]>([]);
  const [qrLink, setQrLink] = useState<Link | null>(null);

  const allSelected = links.length > 0 && selectedIds.length === links.length;

  const toggleAll = () =>
    onSelectChange(allSelected ? [] : links.map((l) => l.id));

  const toggleOne = (id: number) =>
    onSelectChange(
      selectedIds.includes(id)
        ? selectedIds.filter((x) => x !== id)
        : [...selectedIds, id]
    );

  const copyUrl = useCallback(async (link: Link) => {
    const url = buildShortUrl(link.slug);
    await navigator.clipboard.writeText(url);
    toast.success("URL copied to clipboard");
  }, []);

  const COLS = [
    { key: "slug", label: "Short Link" },
    { key: "originalUrl", label: "Destination" },
    { key: "clicks", label: "Clicks" },
    { key: "status", label: "Status" },
    { key: "createdAt", label: "Created" },
  ];

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!links.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <ExternalLink className="w-7 h-7 text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-foreground">No links found</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Create your first short link to get started.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="w-10 px-4 py-3">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={toggleAll}
                    aria-label="Select all"
                  />
                </th>
                {COLS.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-left font-medium text-muted-foreground cursor-pointer hover:text-foreground select-none"
                    onClick={() => onSort(col.key)}
                  >
                    <span className="flex items-center gap-1.5">
                      {col.label}
                      <SortIcon field={col.key} active={sortBy === col.key} order={sortOrder} />
                    </span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {links.map((link) => {
                const shortUrl = buildShortUrl(link.slug);
                const selected = selectedIds.includes(link.id);
                return (
                  <tr
                    key={link.id}
                    className={`hover:bg-muted/30 transition-colors ${selected ? "bg-primary/5" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selected}
                        onCheckedChange={() => toggleOne(link.id)}
                        aria-label={`Select ${link.slug}`}
                      />
                    </td>

                    {/* Short link */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-primary">
                          /{link.slug}
                        </span>
                        <button
                          onClick={() => copyUrl(link)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          title="Copy URL"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={shortUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          title="Open link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    {/* Destination */}
                    <td className="px-4 py-3 max-w-xs">
                      <span
                        className="block truncate text-muted-foreground text-xs"
                        title={link.originalUrl}
                      >
                        {link.originalUrl}
                      </span>
                    </td>

                    {/* Clicks */}
                    <td className="px-4 py-3">
                      <span className="font-medium">{link.clicks.toLocaleString()}</span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3">
                      {link.status === "active" ? (
                        <Badge variant="success" className="gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1 text-muted-foreground">
                          <XCircle className="w-3 h-3" /> Inactive
                        </Badge>
                      )}
                    </td>

                    {/* Created */}
                    <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                      {formatDateTime(link.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => copyUrl(link)}>
                            <Copy className="w-4 h-4 mr-2" /> Copy URL
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setQrLink(link)}>
                            <QrCode className="w-4 h-4 mr-2" /> QR Code
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setEditLink(link)}>
                            <Edit className="w-4 h-4 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteIds([link.id])}
                          >
                            <Trash2 className="w-4 h-4 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit dialog */}
      <LinkFormDialog
        open={Boolean(editLink)}
        onOpenChange={(v) => !v && setEditLink(null)}
        link={editLink}
        onSuccess={onRefresh}
      />

      {/* Delete dialog */}
      <DeleteDialog
        open={deleteIds.length > 0}
        onOpenChange={(v) => !v && setDeleteIds([])}
        ids={deleteIds}
        onSuccess={() => { onRefresh(); onSelectChange([]); }}
      />

      {/* QR dialog */}
      {qrLink && (
        <QRDialog
          open={Boolean(qrLink)}
          onOpenChange={(v) => !v && setQrLink(null)}
          url={buildShortUrl(qrLink.slug)}
          slug={qrLink.slug}
        />
      )}
    </>
  );
}
