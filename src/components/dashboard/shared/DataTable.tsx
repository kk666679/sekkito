"use client";

import * as React from "react";
import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils";
import type { TableColumn } from "../types";

import * as BadgeUI from "@/components/ui/badge";
import * as ButtonUI from "@/components/ui/button";
import * as CheckboxUI from "@/components/ui/checkbox";
import * as DropdownUI from "@/components/ui/dropdown-menu";
import * as EmptyUI from "@/components/ui/empty";
import * as InputUI from "@/components/ui/input";
import * as PaginationUI from "@/components/ui/pagination";
import * as SelectUI from "@/components/ui/select";
import * as SkeletonUI from "@/components/ui/skeleton";
import * as TableUI from "@/components/ui/table";

export type DataTableProps<T extends Record<string, unknown> = Record<string, unknown>> = {
  columns: TableColumn<T>[];
  rows: T[];
  loading?: boolean;
  pageSize?: number;
  selectable?: boolean;
  onSelectionChange?: (rows: T[]) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  rowActions?: (row: T) => { label: string; onClick?: () => void; destructive?: boolean }[];
  toolbar?: React.ReactNode;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  loading = false,
  pageSize = 8,
  selectable = false,
  onSelectionChange,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting filters or create a new entry.",
  rowActions,
  toolbar,
}: DataTableProps<T>) {
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<Set<number>>(new Set());
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    if (!query.trim()) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q)));
  }, [rows, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);

  React.useEffect(() => {
    onSelectionChange?.(rows.filter((_, i) => selected.has(i)));
  }, [selected, rows, onSelectionChange]);

  const toggleAll = (checked: boolean) => {
    if (checked) setSelected(new Set(pageRows.map((_, i) => start + i)));
    else setSelected(new Set());
  };

  const toggleOne = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Icon name="search" size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" aria-hidden="true" />
          <InputUI.Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search records…"
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          {toolbar}
          <SelectUI.Select defaultValue="all">
            <SelectUI.SelectTrigger className="w-[140px]">
              <SelectUI.SelectValue placeholder="Status" />
            </SelectUI.SelectTrigger>
            <SelectUI.SelectContent>
              <SelectUI.SelectItem value="all">All statuses</SelectUI.SelectItem>
              <SelectUI.SelectItem value="active">Active</SelectUI.SelectItem>
              <SelectUI.SelectItem value="pending">Pending</SelectUI.SelectItem>
            </SelectUI.SelectContent>
          </SelectUI.Select>
        </div>
      </div>

      <div className="rounded-xl border border-white/8 bg-white/[0.02]">
        <TableUI.Table>
          <TableUI.TableHeader>
            <TableUI.TableRow>
              {selectable ? (
                <TableUI.TableHead className="w-10">
                  <CheckboxUI.Checkbox
                    checked={pageRows.length > 0 && pageRows.every((_, i) => selected.has(start + i))}
                    onCheckedChange={(v) => toggleAll(Boolean(v))}
                  />
                </TableUI.TableHead>
              ) : null}
              {columns.map((c) => (
                <TableUI.TableHead key={c.key} style={{ width: c.width }} className={cn(c.align === "right" && "text-right", c.align === "center" && "text-center")}>
                  {c.label}
                </TableUI.TableHead>
              ))}
              {rowActions ? <TableUI.TableHead className="w-12" /> : null}
            </TableUI.TableRow>
          </TableUI.TableHeader>
          <TableUI.TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableUI.TableRow key={i}>
                  {selectable ? <TableUI.TableCell><SkeletonUI.Skeleton className="h-4 w-4" /></TableUI.TableCell> : null}
                  {columns.map((c) => (
                    <TableUI.TableCell key={c.key}><SkeletonUI.Skeleton className="h-4 w-24" /></TableUI.TableCell>
                  ))}
                </TableUI.TableRow>
              ))
            ) : pageRows.length === 0 ? (
              <TableUI.TableRow>
                <TableUI.TableCell colSpan={columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)}>
                  <EmptyUI.Empty className="border-0 py-8">
                    <EmptyUI.EmptyHeader>
                      <EmptyUI.EmptyTitle>{emptyTitle}</EmptyUI.EmptyTitle>
                      <EmptyUI.EmptyPenerangan>{emptyDescription}</EmptyUI.EmptyPenerangan>
                    </EmptyUI.EmptyHeader>
                  </EmptyUI.Empty>
                </TableUI.TableCell>
              </TableUI.TableRow>
            ) : (
              pageRows.map((row, i) => {
                const idx = start + i;
                return (
                  <TableUI.TableRow key={idx} data-state={selected.has(idx) ? "selected" : undefined}>
                    {selectable ? (
                      <TableUI.TableCell>
                        <CheckboxUI.Checkbox checked={selected.has(idx)} onCheckedChange={() => toggleOne(idx)} />
                      </TableUI.TableCell>
                    ) : null}
                    {columns.map((c) => (
                      <TableUI.TableCell key={c.key} className={cn(c.align === "right" && "text-right", c.align === "center" && "text-center")}>
                        {c.render ? c.render(row) : String(row[c.key] ?? "")}
                      </TableUI.TableCell>
                    ))}
                    {rowActions ? (
                      <TableUI.TableCell>
                        <DropdownUI.DropdownMenu>
                        <DropdownUI.DropdownMenuTrigger className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/5 hover:text-white">
                          <Icon name="more-horizontal" size={15} aria-hidden="true" />
                        </DropdownUI.DropdownMenuTrigger>
                          <DropdownUI.DropdownMenuContent align="end" className="border-white/10 bg-[#0f0f0f] text-white">
                            {rowActions(row).map((a) => (
                              <DropdownUI.DropdownMenuItem key={a.label} onClick={a.onClick} className={a.destructive ? "text-rose-300" : undefined}>
                                {a.label}
                              </DropdownUI.DropdownMenuItem>
                            ))}
                          </DropdownUI.DropdownMenuContent>
                        </DropdownUI.DropdownMenu>
                      </TableUI.TableCell>
                    ) : null}
                  </TableUI.TableRow>
                );
              })
            )}
          </TableUI.TableBody>
        </TableUI.Table>
      </div>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-white/45">
          Showing {filtered.length === 0 ? 0 : start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length}
        </p>
        <PaginationUI.Pagination>
          <PaginationUI.PaginationContent>
            <PaginationUI.PaginationItem>
              <PaginationUI.PaginationPrevious onClick={() => setPage((p) => Math.max(1, p - 1))} />
            </PaginationUI.PaginationItem>
            {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => {
              const n = i + 1;
              return (
                <PaginationUI.PaginationItem key={n}>
                  <PaginationUI.PaginationLink isActive={n === safePage} onClick={() => setPage(n)}>
                    {n}
                  </PaginationUI.PaginationLink>
                </PaginationUI.PaginationItem>
              );
            })}
            <PaginationUI.PaginationItem>
              <PaginationUI.PaginationNext onClick={() => setPage((p) => Math.min(totalPages, p + 1))} />
            </PaginationUI.PaginationItem>
          </PaginationUI.PaginationContent>
        </PaginationUI.Pagination>
      </div>
    </div>
  );
}
