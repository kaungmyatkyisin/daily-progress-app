"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type DailyProgressRecord = {
  id: number;
  assigned_by: string | null;
  start_date: string | null;
  due_date: string | null;
  active_date: string | null;
  customer: string | null;
  vendor: string | null;
  region: string | null;
  project_name: string | null;
  qty: number | null;
  workload: string | null;
  status: string | null;
  remark: string | null;
  contract_start_date: string | null;
  contract_end_date: string | null;
  created_at?: string | null;
};

type DailyProgressForm = {
  assigned_by: string;
  start_date: string;
  due_date: string;
  active_date: string;
  customer: string;
  vendor: string;
  region: string;
  project_name: string;
  qty: string;
  workload: string;
  status: string;
  remark: string;
  contract_start_date: string;
  contract_end_date: string;
};

const allColumns: { key: keyof DailyProgressRecord; label: string }[] = [
  { key: "assigned_by", label: "Assigned By" },
  { key: "start_date", label: "Start Date" },
  { key: "due_date", label: "Due Date" },
  { key: "active_date", label: "Active Date" },
  { key: "customer", label: "Customer" },
  { key: "vendor", label: "Vendor" },
  { key: "region", label: "Region" },
  { key: "project_name", label: "Project Name" },
  { key: "qty", label: "Qty" },
  { key: "workload", label: "Workload" },
  { key: "status", label: "Status" },
  { key: "remark", label: "Remark" },
  { key: "contract_start_date", label: "Contract Start" },
  { key: "contract_end_date", label: "Contract End" },
];

const visibleTableColumns: {
  key: keyof DailyProgressRecord;
  label: string;
}[] = [
  { key: "start_date", label: "Start Date" },
  { key: "customer", label: "Customer" },
  { key: "project_name", label: "Project Name" },
  { key: "status", label: "Status" },
];

export default function RecordsPage() {
  const [records, setRecords] = useState<DailyProgressRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [editingRecord, setEditingRecord] =
    useState<DailyProgressRecord | null>(null);
  const [editForm, setEditForm] = useState<DailyProgressForm | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    const fetchRecords = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      const { data, error } = await supabase
        .from("daily_progress")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setRecords((data ?? []) as DailyProgressRecord[]);
      }

      setIsLoading(false);
    };

    void fetchRecords();
  }, []);

  const handleExportCsv = () => {
    if (!records.length) return;

    const header = allColumns.map((c) => c.label).join(",");

    const escape = (value: unknown) => {
      if (value === null || value === undefined) return "";
      const str = String(value);
      if (str.includes('"') || str.includes(",") || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = records.map((record) =>
      allColumns
        .map((col) => {
          const value = record[col.key];
          return escape(value);
        })
        .join(","),
    );

    const csvContent = [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "daily_progress_records.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const openEditModal = (record: DailyProgressRecord) => {
    setEditingRecord(record);
    setEditForm({
      assigned_by: record.assigned_by ?? "",
      start_date: record.start_date ?? "",
      due_date: record.due_date ?? "",
      active_date: record.active_date ?? "",
      customer: record.customer ?? "",
      vendor: record.vendor ?? "",
      region: record.region ?? "",
      project_name: record.project_name ?? "",
      qty: record.qty !== null && record.qty !== undefined ? String(record.qty) : "",
      workload: record.workload ?? "",
      status: record.status ?? "",
      remark: record.remark ?? "",
      contract_start_date: record.contract_start_date ?? "",
      contract_end_date: record.contract_end_date ?? "",
    });
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const closeEditModal = () => {
    setEditingRecord(null);
    setEditForm(null);
    setIsUpdating(false);
  };

  const handleDelete = async (record: DailyProgressRecord) => {
    if (!record.id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this record?",
    );
    if (!confirmed) return;

    setDeletingId(record.id);
    setErrorMessage(null);
    setSuccessMessage(null);

    const { error } = await supabase
      .from("daily_progress")
      .delete()
      .eq("id", record.id);

    if (error) {
      setErrorMessage(error.message);
    } else {
      setRecords((prev) => prev.filter((r) => r.id !== record.id));
      setSuccessMessage("Record deleted successfully.");
    }

    setDeletingId(null);
  };

  const handleEditChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setEditForm((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingRecord || !editForm) return;

    setIsUpdating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const qtyNumber =
      editForm.qty.trim() === "" || Number.isNaN(Number(editForm.qty))
        ? null
        : Number(editForm.qty);

    const { error } = await supabase
      .from("daily_progress")
      .update({
        assigned_by: editForm.assigned_by || null,
        start_date: editForm.start_date || null,
        due_date: editForm.due_date || null,
        active_date: editForm.active_date || null,
        customer: editForm.customer || null,
        vendor: editForm.vendor || null,
        region: editForm.region || null,
        project_name: editForm.project_name || null,
        qty: qtyNumber,
        workload: editForm.workload || null,
        status: editForm.status || null,
        remark: editForm.remark || null,
        contract_start_date: editForm.contract_start_date || null,
        contract_end_date: editForm.contract_end_date || null,
      })
      .eq("id", editingRecord.id);

    if (error) {
      setErrorMessage(error.message);
      setIsUpdating(false);
      return;
    }

    setRecords((prev) =>
      prev.map((record) =>
        record.id === editingRecord.id
          ? {
              ...record,
              assigned_by: editForm.assigned_by || null,
              start_date: editForm.start_date || null,
              due_date: editForm.due_date || null,
              active_date: editForm.active_date || null,
              customer: editForm.customer || null,
              vendor: editForm.vendor || null,
              region: editForm.region || null,
              project_name: editForm.project_name || null,
              qty: qtyNumber,
              workload: editForm.workload || null,
              status: editForm.status || null,
              remark: editForm.remark || null,
              contract_start_date: editForm.contract_start_date || null,
              contract_end_date: editForm.contract_end_date || null,
            }
          : record,
      ),
    );

    setSuccessMessage("Record updated successfully.");
    closeEditModal();
  };

  return (
    <div className="min-h-screen px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl animate-form-in">
        <header className="mb-8 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="bg-gradient-to-r from-sky-500 to-emerald-600 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
              Cloud Solutions Records
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Review and export activity from the ATG Cloud Solutions team.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={!records.length}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-sky-400 to-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_22px_rgba(56,189,248,0.6)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(16,185,129,0.75)] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Export to CSV
          </button>
        </header>

        <main className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:p-6">
          {successMessage && (
            <div className="mb-4 rounded-xl border border-emerald-400/40 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {successMessage}
            </div>
          )}
          {isLoading ? (
            <div className="flex h-32 items-center justify-center text-sm text-slate-500">
              Loading records...
            </div>
          ) : errorMessage ? (
            <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
              {errorMessage}
            </div>
          ) : !records.length ? (
            <div className="flex h-32 items-center justify-center text-sm text-slate-500">
              No records found.
            </div>
          ) : (
            <>
              {/* Desktop table view */}
              <div className="hidden md:block">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <table className="min-w-full border-separate border-spacing-0 text-left text-sm text-slate-900">
                    <thead>
                      <tr>
                        {visibleTableColumns.map((column) => (
                          <th
                            key={column.key}
                            className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                          >
                            {column.label}
                          </th>
                        ))}
                        <th className="border-b border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((record) => {
                        const isExpanded = expandedId === record.id;
                        return [
                          <tr
                            key={`${record.id}-main`}
                            className="border-b border-slate-100 bg-white transition-colors hover:bg-slate-50"
                          >
                            {visibleTableColumns.map((column) => {
                              const value = record[column.key];
                              if (column.key === "status") {
                                const statusLabel =
                                  value === null ||
                                  value === undefined ||
                                  value === ""
                                    ? "Unknown"
                                    : String(value);
                                return (
                                  <td
                                    key={column.key}
                                    className="px-4 py-3 align-middle text-xs"
                                  >
                                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                      {statusLabel}
                                    </span>
                                  </td>
                                );
                              }

                              return (
                                <td
                                  key={column.key}
                                  className="max-w-xs truncate px-4 py-3 align-middle text-xs text-slate-900"
                                  title={
                                    value === null || value === undefined
                                      ? ""
                                      : String(value)
                                  }
                                >
                                  {value === null ||
                                  value === undefined ||
                                  value === ""
                                    ? "–"
                                    : String(value)}
                                </td>
                              );
                            })}
                            <td className="px-4 py-3 align-middle text-xs">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(record)}
                                  className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 shadow-sm shadow-sky-100 transition-all duration-200 hover:border-sky-400 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDelete(record)}
                                  disabled={deletingId === record.id}
                                  className="inline-flex items-center justify-center rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 shadow-sm shadow-red-100 transition-all duration-200 hover:border-red-400 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                >
                                  {deletingId === record.id
                                    ? "Deleting..."
                                    : "Delete"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedId(
                                      isExpanded ? null : record.id,
                                    )
                                  }
                                  className="inline-flex items-center justify-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 shadow-sm shadow-emerald-100 transition-all duration-200 hover:border-emerald-400 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                  aria-label="View details"
                                >
                                  <span
                                    className={`inline-block transform transition-transform ${
                                      isExpanded ? "rotate-90" : ""
                                    }`}
                                  >
                                    ❯
                                  </span>
                                </button>
                              </div>
                            </td>
                          </tr>,
                          isExpanded ? (
                            <tr key={`${record.id}-details`}>
                              <td
                                colSpan={visibleTableColumns.length + 1}
                                className="border-b border-slate-100 bg-slate-50 px-6 py-4"
                              >
                                <div className="grid gap-4 md:grid-cols-3">
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Assigned By
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.assigned_by || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Vendor
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.vendor || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Region
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.region || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Workload
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.workload || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Quantity
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.qty ?? "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Active Date
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.active_date || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Contract Start
                                    </p>
                                    <p className="text-xs text-zinc-100">
                                      {record.contract_start_date || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                                      Contract End
                                    </p>
                                    <p className="text-xs text-slate-900">
                                      {record.contract_end_date || "–"}
                                    </p>
                                  </div>
                                  <div className="space-y-1 md:col-span-3">
                                    <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                                      Remarks
                                    </p>
                                    <p className="text-xs leading-relaxed text-slate-900">
                                      {record.remark || "–"}
                                    </p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : null,
                        ];
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile card view */}
              <div className="space-y-4 md:hidden">
                {records.map((record) => (
                  <div
                    key={record.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60"
                  >
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Start Date
                        </p>
                        <p className="text-sm text-slate-900">
                          {record.start_date || "–"}
                        </p>
                      </div>
                      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                        {record.status || "Unknown"}
                      </span>
                    </div>

                    <div className="mb-3 grid grid-cols-1 gap-3">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Customer
                        </p>
                        <p className="text-sm text-slate-900">
                          {record.customer || "–"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Project
                        </p>
                        <p className="text-sm text-slate-900">
                          {record.project_name || "–"}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3 grid grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Assigned By
                        </p>
                        <p className="text-slate-900">
                          {record.assigned_by || "–"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Vendor
                        </p>
                        <p className="text-slate-900">
                          {record.vendor || "–"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Region
                        </p>
                        <p className="text-slate-900">
                          {record.region || "–"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                          Qty
                        </p>
                        <p className="text-zinc-100">
                          {record.qty ?? "–"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                          Contract Start
                        </p>
                        <p className="text-zinc-100">
                          {record.contract_start_date || "–"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                          Contract End
                        </p>
                        <p className="text-slate-900">
                          {record.contract_end_date || "–"}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4 space-y-1 text-xs">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                        Remark
                      </p>
                      <p className="leading-relaxed text-slate-900">
                        {record.remark || "–"}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(record)}
                        className="rounded-full border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 shadow-sm shadow-sky-100 transition-all duration-200 hover:border-sky-400 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(record)}
                        disabled={deletingId === record.id}
                        className="inline-flex items-center justify-center rounded-full border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 shadow-sm shadow-red-100 transition-all duration-200 hover:border-red-400 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                      >
                        {deletingId === record.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </main>
      </div>

      {editingRecord && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-2xl shadow-slate-300/60 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Edit Record
                </h2>
                <p className="text-xs text-slate-500">
                  Update the fields and save your changes.
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                disabled={isUpdating}
              >
                Close
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="assigned_by"
                    className="text-xs font-medium text-slate-700"
                  >
                    Assigned By
                  </label>
                  <input
                    id="assigned_by"
                    name="assigned_by"
                    type="text"
                    value={editForm.assigned_by}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="customer"
                    className="text-xs font-medium text-slate-700"
                  >
                    Customer
                  </label>
                  <input
                    id="customer"
                    name="customer"
                    type="text"
                    value={editForm.customer}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="vendor"
                    className="text-xs font-medium text-slate-700"
                  >
                    Vendor
                  </label>
                  <input
                    id="vendor"
                    name="vendor"
                    type="text"
                    value={editForm.vendor}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="region"
                    className="text-xs font-medium text-slate-700"
                  >
                    Region
                  </label>
                  <input
                    id="region"
                    name="region"
                    type="text"
                    value={editForm.region}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="project_name"
                    className="text-xs font-medium text-slate-700"
                  >
                    Project Name
                  </label>
                  <input
                    id="project_name"
                    name="project_name"
                    type="text"
                    value={editForm.project_name}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qty"
                    className="text-xs font-medium text-slate-700"
                  >
                    Quantity
                  </label>
                  <input
                    id="qty"
                    name="qty"
                    type="number"
                    inputMode="decimal"
                    value={editForm.qty}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="workload"
                    className="text-xs font-medium text-slate-700"
                  >
                    Workload
                  </label>
                  <input
                    id="workload"
                    name="workload"
                    type="text"
                    value={editForm.workload}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="status"
                    className="text-xs font-medium text-slate-700"
                  >
                    Status
                  </label>
                  <input
                    id="status"
                    name="status"
                    type="text"
                    value={editForm.status}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="start_date"
                    className="text-xs font-medium text-slate-700"
                  >
                    Start Date
                  </label>
                  <input
                    id="start_date"
                    name="start_date"
                    type="date"
                    value={editForm.start_date}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="due_date"
                    className="text-xs font-medium text-slate-700"
                  >
                    Due Date
                  </label>
                  <input
                    id="due_date"
                    name="due_date"
                    type="date"
                    value={editForm.due_date}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="active_date"
                    className="text-xs font-medium text-slate-700"
                  >
                    Active Date
                  </label>
                  <input
                    id="active_date"
                    name="active_date"
                    type="date"
                    value={editForm.active_date}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contract_start_date"
                    className="text-xs font-medium text-slate-700"
                  >
                    Contract Start
                  </label>
                  <input
                    id="contract_start_date"
                    name="contract_start_date"
                    type="date"
                    value={editForm.contract_start_date}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contract_end_date"
                    className="text-xs font-medium text-slate-700"
                  >
                    Contract End
                  </label>
                  <input
                    id="contract_end_date"
                    name="contract_end_date"
                    type="date"
                    value={editForm.contract_end_date}
                    onChange={handleEditChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="remark"
                  className="text-xs font-medium text-slate-700"
                >
                  Remark
                </label>
                <textarea
                  id="remark"
                  name="remark"
                  rows={3}
                  value={editForm.remark}
                  onChange={handleEditChange}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none ring-0 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={isUpdating}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-400 to-emerald-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_0_18px_rgba(56,189,248,0.5)] transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_0_26px_rgba(16,185,129,0.7)] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isUpdating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
