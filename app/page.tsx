"use client";

import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";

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

const initialFormState: DailyProgressForm = {
  assigned_by: "",
  start_date: "",
  due_date: "",
  active_date: "",
  customer: "",
  vendor: "",
  region: "",
  project_name: "",
  qty: "",
  workload: "",
  status: "",
  remark: "",
  contract_start_date: "",
  contract_end_date: "",
};

export default function Home() {
  const [form, setForm] = useState<DailyProgressForm>(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    try {
      const qtyNumber =
        form.qty.trim() === "" || Number.isNaN(Number(form.qty))
          ? null
          : Number(form.qty);

      const { error } = await supabase.from("daily_progress").insert([
        {
          assigned_by: form.assigned_by || null,
          start_date: form.start_date || null,
          due_date: form.due_date || null,
          active_date: form.active_date || null,
          customer: form.customer || null,
          vendor: form.vendor || null,
          region: form.region || null,
          project_name: form.project_name || null,
          qty: qtyNumber,
          workload: form.workload || null,
          status: form.status || null,
          remark: form.remark || null,
          contract_start_date: form.contract_start_date || null,
          contract_end_date: form.contract_end_date || null,
        },
      ]);

      if (error) {
        throw error;
      }

      setSuccessMessage("Entry saved successfully.");
      setForm(initialFormState);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save entry.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-10 text-slate-900">
      <div className="relative mx-auto max-w-4xl animate-form-in">
        <header className="relative mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              ATG Systems · Cloud Solutions
            </p>
            <h1 className="mt-2 bg-gradient-to-r from-sky-500 to-emerald-600 bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl">
              Cloud Solutions Team
            </h1>
            <p className="mt-2 max-w-xl text-sm text-slate-500">
              Log work, timelines, and key project details for the ATG Cloud Solutions team.
            </p>
          </div>
        </header>

        <main className="rounded-2xl border border-slate-200/80 bg-white/70 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.12)] backdrop-blur-2xl sm:p-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-8"
            autoComplete="off"
          >
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                    Project Details
                  </h2>
                  <p className="text-xs text-slate-500">
                    Who is this for and what are you working on?
                  </p>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="assigned_by"
                  className="text-sm font-medium text-slate-900"
                >
                  Assigned By
                </label>
                <input
                  id="assigned_by"
                  name="assigned_by"
                  type="text"
                  value={form.assigned_by}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="customer"
                  className="text-sm font-medium text-slate-900"
                >
                  Customer
                </label>
                <input
                  id="customer"
                  name="customer"
                  type="text"
                  value={form.customer}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="vendor"
                  className="text-sm font-medium text-slate-900"
                >
                  Vendor
                </label>
                <input
                  id="vendor"
                  name="vendor"
                  type="text"
                  value={form.vendor}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="region"
                  className="text-sm font-medium text-slate-900"
                >
                  Region
                </label>
                <input
                  id="region"
                  name="region"
                  type="text"
                  value={form.region}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="project_name"
                  className="text-sm font-medium text-slate-900"
                >
                  Project Name
                </label>
                <input
                  id="project_name"
                  name="project_name"
                  type="text"
                  value={form.project_name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="qty"
                  className="text-sm font-medium text-slate-900"
                >
                  Quantity
                </label>
                <input
                  id="qty"
                  name="qty"
                  type="number"
                  inputMode="decimal"
                  value={form.qty}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="workload"
                  className="text-sm font-medium text-slate-900"
                >
                  Workload
                </label>
                <input
                  id="workload"
                  name="workload"
                  type="text"
                  value={form.workload}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="status"
                  className="text-sm font-medium text-slate-700"
                >
                  Status
                </label>
                <input
                  id="status"
                  name="status"
                  type="text"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-500"
                />
              </div>
              </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Timeline
                </h2>
                <p className="text-xs text-slate-500">
                  Key dates that define this task and contract.
                </p>
              </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <label
                  htmlFor="start_date"
                  className="text-sm font-medium text-slate-900"
                >
                  Start Date
                </label>
                <input
                  id="start_date"
                  name="start_date"
                  type="date"
                  value={form.start_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="due_date"
                  className="text-sm font-medium text-slate-900"
                >
                  Due Date
                </label>
                <input
                  id="due_date"
                  name="due_date"
                  type="date"
                  value={form.due_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="active_date"
                  className="text-sm font-medium text-slate-900"
                >
                  Active Date
                </label>
                <input
                  id="active_date"
                  name="active_date"
                  type="date"
                  value={form.active_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contract_start_date"
                  className="text-sm font-medium text-slate-900"
                >
                  Contract Start Date
                </label>
                <input
                  id="contract_start_date"
                  name="contract_start_date"
                  type="date"
                  value={form.contract_start_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contract_end_date"
                  className="text-sm font-medium text-slate-900"
                >
                  Contract End Date
                </label>
                <input
                  id="contract_end_date"
                  name="contract_end_date"
                  type="date"
                  value={form.contract_end_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
                />
              </div>
            </div>
            </section>

            <section className="space-y-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Additional Info
                </h2>
                <p className="text-xs text-slate-500">
                  Add any context or remarks to make this entry clearer.
                </p>
              </div>

            <div className="space-y-2">
              <label
                htmlFor="remark"
                  className="text-sm font-medium text-slate-900"
              >
                Remark
              </label>
              <textarea
                id="remark"
                name="remark"
                value={form.remark}
                onChange={handleChange}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-0 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus:border-transparent focus:ring-2 focus:ring-sky-400"
              />
            </div>
            </section>

            {successMessage && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                {successMessage}
              </div>
            )}

            {errorMessage && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {errorMessage}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setForm(initialFormState);
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm shadow-slate-200 transition-all duration-300 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                disabled={isSubmitting}
              >
                Clear
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(56,189,248,0.55)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_32px_rgba(16,185,129,0.7)] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {isSubmitting && (
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-900/90 border-t-transparent" />
                )}
                <span>{isSubmitting ? "Saving..." : "Save Entry"}</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
