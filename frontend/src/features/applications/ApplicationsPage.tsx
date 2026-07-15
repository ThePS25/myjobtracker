import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import { Plus, RotateCcw } from "lucide-react";
import { fetchApplications } from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { useFilterStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  APPLICATION_SOURCE,
  APPLICATION_STATUS,
  PRIORITY,
  WORK_MODE,
  type Application,
  type ApplicationStatus,
  type Priority,
} from "@/types";
import {
  formatDate,
  priorityBadgeVariant,
  statusBadgeVariant,
} from "@/lib/format";

const columnHelper = createColumnHelper<Application>();

export function ApplicationsPage() {
  const filters = useFilterStore();
  const params = useMemo(
    () => ({
      search: filters.search || undefined,
      status: filters.status || undefined,
      source: filters.source || undefined,
      priority: filters.priority || undefined,
      workMode: filters.workMode || undefined,
      company: filters.company || undefined,
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
      sort: filters.sort || "newest",
      limit: 50,
    }),
    [filters]
  );

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.applications(params),
    queryFn: () => fetchApplications(params),
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("companyName", {
        header: "Company",
        cell: (info) => (
          <Link
            to={`/applications/${info.row.original._id}`}
            className="font-medium hover:underline"
          >
            {info.getValue()}
          </Link>
        ),
      }),
      columnHelper.accessor("role", {
        header: "Role",
        cell: (info) => (
          <span className="text-muted-foreground">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: (info) => (
          <Badge variant={statusBadgeVariant(info.getValue() as ApplicationStatus)}>
            {info.getValue()}
          </Badge>
        ),
      }),
      columnHelper.accessor("priority", {
        header: "Priority",
        cell: (info) => (
          <Badge variant={priorityBadgeVariant(info.getValue() as Priority)}>
            {info.getValue()}
          </Badge>
        ),
      }),
      columnHelper.accessor("applicationSource", {
        header: "Source",
        cell: (info) => info.getValue() || "—",
      }),
      columnHelper.accessor("applicationDate", {
        header: "Applied",
        cell: (info) => formatDate(info.getValue()),
      }),
      columnHelper.accessor("workMode", {
        header: "Mode",
        cell: (info) => info.getValue() || "—",
      }),
    ],
    []
  );

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold">
            Pipeline
          </p>
          <h1 className="text-3xl font-semibold tracking-tight mt-1">Applications</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {data ? `${data.total} total` : "Loading…"}
          </p>
        </div>
        <Button asChild>
          <Link to="/applications/new">
            <Plus className="h-4 w-4" />
            New Application
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 items-end rounded-xl border border-border/80 bg-card/70 p-3.5 backdrop-blur-sm">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Company</p>
          <Input
            className="w-36"
            value={filters.company}
            onChange={(e) => filters.setFilter("company", e.target.value)}
            placeholder="Filter company"
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Status</p>
          <Select
            value={filters.status || "all"}
            onValueChange={(v) =>
              filters.setFilter("status", v === "all" ? "" : v)
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {APPLICATION_STATUS.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Source</p>
          <Select
            value={filters.source || "all"}
            onValueChange={(v) =>
              filters.setFilter("source", v === "all" ? "" : v)
            }
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {APPLICATION_SOURCE.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Priority</p>
          <Select
            value={filters.priority || "all"}
            onValueChange={(v) =>
              filters.setFilter("priority", v === "all" ? "" : v)
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {PRIORITY.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Work Mode</p>
          <Select
            value={filters.workMode || "all"}
            onValueChange={(v) =>
              filters.setFilter("workMode", v === "all" ? "" : v)
            }
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {WORK_MODE.map((m) => (
                <SelectItem key={m} value={m}>
                  {m}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">From</p>
          <Input
            type="date"
            className="w-36"
            value={filters.dateFrom}
            onChange={(e) => filters.setFilter("dateFrom", e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">To</p>
          <Input
            type="date"
            className="w-36"
            value={filters.dateTo}
            onChange={(e) => filters.setFilter("dateTo", e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Sort</p>
          <Select
            value={filters.sort}
            onValueChange={(v) => filters.setFilter("sort", v)}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="dateApplied">Date Applied</SelectItem>
              <SelectItem value="company">Company</SelectItem>
              <SelectItem value="status">Status</SelectItem>
              <SelectItem value="priority">Priority</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="ghost" size="sm" onClick={filters.resetFilters}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </Button>
      </div>

      {error && (
        <p className="text-sm text-destructive">{(error as Error).message}</p>
      )}

      <div className="rounded-xl border border-border/80 overflow-hidden bg-card/70">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 border-b border-border">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id}>
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && table.getRowModel().rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    No applications found.{" "}
                    <Link to="/applications/new" className="underline">
                      Create one
                    </Link>
                  </td>
                </tr>
              )}
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
