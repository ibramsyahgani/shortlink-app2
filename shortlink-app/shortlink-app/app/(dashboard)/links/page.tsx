"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Download, Trash2, Search, Filter, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { LinksTable } from "@/components/links/links-table";
import { LinkFormDialog } from "@/components/links/link-form-dialog";
import { DeleteDialog } from "@/components/links/delete-dialog";
import { toCSV } from "@/lib/utils";
import type { Link, PaginatedResponse } from "@/types";

const PAGE_SIZES = [10, 25, 50];

export default function LinksPage() {
  const [data, setData] = useState<PaginatedResponse<Link> | null>(null);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Query state
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const fetchLinks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        search,
        status,
        sortBy,
        sortOrder,
      });
      const res = await fetch(`/api/links?${params}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, status, sortBy, sortOrder]);

  useEffect(() => { fetchLinks(); }, [fetchLinks]);

  // Debounce search
  useEffect(() => {
    setPage(1);
  }, [search, status, sortBy, sortOrder, pageSize]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const handleExportCSV = async () => {
    try {
      const res = await fetch(`/api/links?page=1&pageSize=10000&status=all`);
      const json = await res.json();
      if (!json.success) { toast.error("Export failed"); return; }

      const csv = toCSV<Link>(json.data.items, [
        { key: "id", label: "ID" },
        { key: "slug", label: "Slug" },
        { key: "originalUrl", label: "Original URL" },
        { key: "clicks", label: "Clicks" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Created At" },
        { key: "updatedAt", label: "Updated At" },
      ]);

      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shortlinks-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported");
    } catch {
      toast.error("Export failed");
    }
  };

  const totalPages = data?.totalPages ?? 1;

  return (
    <DashboardShell title="Short Links">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search slug or URL…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Page size */}
        <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((s) => (
              <SelectItem key={s} value={String(s)}>{s} / page</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2 ml-auto">
          {/* Bulk delete */}
          {selectedIds.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setBulkDeleteOpen(true)}
              className="gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Delete ({selectedIds.length})
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </Button>

          <Button variant="outline" size="icon" onClick={fetchLinks} title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </Button>

          <Button onClick={() => setCreateOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Link</span>
          </Button>
        </div>
      </div>

      {/* Result info */}
      {!loading && data && (
        <p className="text-sm text-muted-foreground">
          Showing {data.items.length} of {data.total} links
          {selectedIds.length > 0 && ` · ${selectedIds.length} selected`}
        </p>
      )}

      {/* Table */}
      <LinksTable
        links={data?.items ?? []}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        selectedIds={selectedIds}
        onSelectChange={setSelectedIds}
        onRefresh={fetchLinks}
      />

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Dialogs */}
      <LinkFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={fetchLinks}
      />
      <DeleteDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        ids={selectedIds}
        onSuccess={() => { fetchLinks(); setSelectedIds([]); }}
      />
    </DashboardShell>
  );
}
