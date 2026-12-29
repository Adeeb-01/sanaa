import { useState } from "react";
import {
  ArrowUpDown,
  ArrowDown,
  ArrowUp,
  Search,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import {
  useReactTable,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { useApp } from "../store/platformStore";
import { statuses } from "../engine/catalog";
import { Status } from "./ui";
import { Choice } from "./Controls";
import type { Booking, AuditLog } from "../types/flight";

function Grid<T>({
  rows,
  columns,
  open,
  query,
}: {
  rows: T[];
  columns: ColumnDef<T>[];
  open?: (row: T) => void;
  query: string;
}) {
  const { t, en } = useApp();
  const [sorting, set] = useState<SortingState>([]);
  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter: query },
    onSortingChange: set,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10, pageIndex: 0 } },
    autoResetPageIndex: false,
  });
  const total = table.getFilteredRowModel().rows.length;
  return (
    <>
      <div className="table">
        <table>
          <thead>
            {table.getHeaderGroups().map((g) => (
              <tr key={g.id}>
                {g.headers.map((h) => {
                  const sort = h.column.getIsSorted(),
                    Icon =
                      sort === "asc"
                        ? ArrowUp
                        : sort === "desc"
                          ? ArrowDown
                          : ArrowUpDown;
                  return (
                    <th
                      key={h.id}
                      aria-sort={
                        sort === "asc"
                          ? "ascending"
                          : sort === "desc"
                            ? "descending"
                            : "none"
                      }
                    >
                      <button
                        className="row"
                        onClick={h.column.getToggleSortingHandler()}
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        <Icon size={14} />
                      </button>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr
                key={r.id}
                className={open ? "interactive" : ""}
                onClick={open ? () => open(r.original) : undefined}
              >
                {r.getVisibleCells().map((c) => (
                  <td key={c.id}>
                    {flexRender(c.column.columnDef.cell, c.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!total && (
          <p className="empty">
            {t("لا توجد سجلات مطابقة", "No matching records")}
          </p>
        )}
      </div>
      {total > 10 && (
        <div className="between">
          <small>
            {table.getState().pagination.pageIndex + 1} / {table.getPageCount()}
          </small>
          <div className="row">
            <button
              className="icon"
              aria-label="Previous"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              {en ? <ChevronLeft /> : <ChevronRight />}
            </button>
            <button
              className="icon"
              aria-label="Next"
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
            >
              {en ? <ChevronRight /> : <ChevronLeft />}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
function Filter({
  value,
  set,
  label,
}: {
  value: string;
  set: (s: string) => void;
  label: string;
}) {
  return (
    <label className="row tablefilter">
      <Search size={16} />
      <input
        type="search"
        value={value}
        aria-label={label}
        placeholder={label}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  );
}
export function Orders({ open }: { open: (id: string) => void }) {
  const { t, d, savedPrice } = useApp(),
    [query, Q] = useState(""),
    [status, S] = useState("-1");
  const columns: ColumnDef<Booking>[] = [
    {
      accessorKey: "ref",
      header: t("المرجع", "Reference"),
      cell: ({ row: r }) => (
        <button className="link" dir="ltr">
          {r.original.ref}
        </button>
      ),
    },
    {
      id: "pax",
      header: t("المسافر", "Passenger"),
      accessorFn: (b) =>
        b.passengers.map((p) => p.name).join(" ") + " " + b.phone,
      cell: ({ row: { original: b } }) => (
        <>
          {b.passengers[0].name}
          <small>
            <bdi>{b.phone}</bdi>
          </small>
        </>
      ),
    },
    {
      id: "route",
      header: t("المسار", "Route"),
      accessorFn: (b) => b.query.legs[0].from + " → " + b.query.legs[0].to,
      cell: (info) => <bdi dir="ltr">{String(info.getValue())}</bdi>,
    },
    {
      id: "amount",
      header: t("المبلغ", "Sale price"),
      accessorFn: (b) => b.fare.total,
      cell: ({ row: r }) => <strong>{savedPrice(r.original)}</strong>,
    },
    {
      accessorKey: "status",
      header: t("الحالة", "Status"),
      cell: ({ row: r }) => <Status value={r.original.status} />,
    },
    {
      id: "agent",
      accessorFn: (b) => b.owner || "—",
      header: t("الموظف", "Assignee"),
    },
  ];
  return (
    <div className="panel stack ledger">
      <div className="between ordertools">
        <h3>{t("طلبات الحجز", "Bookings")}</h3>
        <div className="row">
          <Filter
            value={query}
            set={Q}
            label={t("مرجع، اسم، هاتف…", "Reference, name, phone…")}
          />
          <Choice
            label={t("تصفية الحالة", "Filter status")}
            value={status}
            options={[
              ["-1", t("كل الحالات", "Any status")],
              ...statuses(t).map((s, i): [string, string] => [String(i), s]),
            ]}
            change={S}
          />
        </div>
      </div>
      <Grid
        key={query + status}
        columns={columns}
        rows={d.bookings.filter((b) => status === "-1" || b.status === +status)}
        query={query.trim()}
        open={(b) => open(b.ref)}
      />
    </div>
  );
}
export function Audit() {
  const { d, t, en } = useApp(),
    [query, Q] = useState("");
  const columns: ColumnDef<AuditLog>[] = [
    {
      accessorKey: "date",
      header: t("التاريخ والوقت", "Time"),
      cell: ({ row: r }) => (
        <bdi dir="ltr">{new Date(r.original.date).toLocaleString("en-GB")}</bdi>
      ),
    },
    {
      id: "role",
      accessorFn: (a) =>
        (
          ({
            admin: t("المدير", "Manager"),
            agent: t("الموظف", "Agent"),
            client: t("العميل", "Customer"),
          }) as Record<string, string>
        )[a.role],
      header: t("الدور", "Role"),
    },
    {
      id: "action",
      header: t("التغيير", "Change"),
      accessorFn: (a) => (en ? a.en : a.ar),
      cell: (info) => <div className="entry">{String(info.getValue())}</div>,
    },
  ];
  return (
    <div className="panel stack ledger">
      <div className="between ordertools">
        <h3>{t("سجل التدقيق", "Audit log")}</h3>
        <Filter
          value={query}
          set={Q}
          label={t("بحث في السجل…", "Search history…")}
        />
      </div>
      <Grid key={query} columns={columns} rows={d.audit} query={query} />
    </div>
  );
}
