import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Download, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Avatar,
  Button,
  Card,
  ConfirmDialog,
  Dropdown,
  EmptyState,
  FormField,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import {
  downloadText,
  fmtDay,
  fmtHours,
  fmtMoney,
  monthKey,
  monthLong,
  toISODate,
} from "@/lib/format";
import {
  monthlySeries,
  outstandingStudents,
  paymentsInRange,
  rollingEarnings,
  totalEarnings,
  type MonthPoint,
} from "@/lib/selectors";
import { PAYMENT_METHODS } from "@/types";
import type { Payment, PaymentMethod } from "@/types";

interface PaymentForm {
  studentId: string;
  date: string;
  amount: string;
  method: PaymentMethod;
  hoursPurchased: string;
  note: string;
}

function emptyForm(studentId = ""): PaymentForm {
  return {
    studentId,
    date: toISODate(new Date()),
    amount: "",
    method: "Bank transfer",
    hoursPurchased: "",
    note: "",
  };
}

export function Payments() {
  const { state, deletePayment } = useStore();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const now = useMemo(() => new Date(), []);

  const [metric, setMetric] = useState<"amount" | "hours">("amount");
  const [monthFilter, setMonthFilter] = useState("all");
  const [studentFilter, setStudentFilter] = useState(() => params.get("studentId") ?? "all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Payment | null>(null);
  const [deleting, setDeleting] = useState<Payment | null>(null);
  const [prefill, setPrefill] = useState("");

  const currency = state.settings.currency;
  const wantsNew = params.get("new") === "1";
  const paramsStudentId = params.get("studentId");

  useEffect(() => {
    if (paramsStudentId) setStudentFilter(paramsStudentId);
  }, [paramsStudentId]);

  useEffect(() => {
    if (wantsNew) setCreating(true);
  }, [wantsNew]);

  const studentById = useMemo(
    () => new Map(state.students.map((s) => [s.id, s])),
    [state.students],
  );

  const closeCreate = () => {
    setCreating(false);
    setPrefill("");
    if (wantsNew) {
      const next = new URLSearchParams(params);
      next.delete("new");
      setParams(next, { replace: true });
    }
  };

  const stats = useMemo(() => {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return {
      allTime: totalEarnings(state.payments),
      thisMonth: totalEarnings(paymentsInRange(state.payments, monthStart, monthEnd)),
      last30: rollingEarnings(state.payments, now).current,
      outstanding: outstandingStudents(state),
    };
  }, [state, now]);

  const series = useMemo(() => monthlySeries(state, 6, now), [state, now]);

  const monthOptions = useMemo(() => {
    const keys = [...new Set(state.payments.map((p) => monthKey(p.date)))].sort((a, b) =>
      b.localeCompare(a),
    );
    return [
      { value: "all", label: "All months" },
      ...keys.map((k) => ({ value: k, label: monthLong(k) })),
    ];
  }, [state.payments]);

  const studentOptions = [
    { value: "all", label: "All students" },
    ...state.students.map((s) => ({ value: s.id, label: s.name })),
  ];

  const ledger = useMemo(() => {
    return [...state.payments]
      .filter((p) => (monthFilter === "all" ? true : monthKey(p.date) === monthFilter))
      .filter((p) => (studentFilter === "all" ? true : p.studentId === studentFilter))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.payments, monthFilter, studentFilter]);

  const totals = useMemo(
    () => ({
      amount: totalsOf(ledger),
      hours: ledger.reduce((sum, p) => sum + (p.hoursPurchased ?? 0), 0),
    }),
    [ledger],
  );

  const exportCsv = () => {
    const header = "Date,Student,Method,Hours purchased,Amount,Note";
    const rows = ledger.map((p) => {
      const student = studentById.get(p.studentId);
      const note = (p.note ?? "").replace(/"/g, '""');
      return [
        p.date,
        `"${(student?.name ?? "Unknown").replace(/"/g, '""')}"`,
        p.method,
        p.hoursPurchased ?? "",
        p.amount.toFixed(2),
        `"${note}"`,
      ].join(",");
    });
    downloadText(
      `lingua-payments-${toISODate(now)}.csv`,
      [header, ...rows].join("\n"),
      "text/csv;charset=utf-8",
    );
    toast.notify("Ledger exported", `${ledger.length} rows saved as CSV`);
  };

  const removePayment = (payment: Payment) => {
    const student = studentById.get(payment.studentId);
    toast.promise(
      () => {
        deletePayment(payment.id);
        return payment;
      },
      {
        loading: "Deleting payment…",
        success: ["Payment deleted", `${student?.name ?? "Row"} · ${fmtMoney(payment.amount, currency)}`],
      },
    );
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h2 className="card-title leading-tight">Payments</h2>
            <p className="mt-1.5 text-sm text-muted">
              Manual ledger of packages and one-off lessons — nothing is invoiced automatically.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" size="md" onClick={exportCsv} disabled={ledger.length === 0}>
              <Download className="size-4" strokeWidth={2.2} aria-hidden="true" />
              Export CSV
            </Button>
            <Button variant="brand" size="md" onClick={() => setCreating(true)}>
              <Plus className="size-4" strokeWidth={2.4} aria-hidden="true" />
              Log payment
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Payment numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile label="Earned all-time" value={fmtMoney(stats.allTime, currency)} hint={`${state.payments.length} payments logged`} />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile
            label="This month"
            value={fmtMoney(stats.thisMonth, currency)}
            hint={now.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile label="Last 30 days" value={fmtMoney(stats.last30, currency)} hint="Rolling window" />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="Packages needing a top-up"
            value={String(stats.outstanding.length)}
            hint="Students with 2 hours or fewer left"
          />
        </AnimatedContent>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-[30px]">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.05}>
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="section-title">Earnings by month</h3>
                <p className="mt-1 text-[12px] text-muted">Logged payments, last six months</p>
              </div>
              <div
                role="group"
                aria-label="Chart metric"
                className="flex items-center gap-0.5 rounded-full bg-white p-0.5 shadow-pill"
              >
                {(
                  [
                    { id: "amount", label: "Earnings" },
                    { id: "hours", label: "Hours" },
                  ] as const
                ).map((option) => {
                  const active = metric === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMetric(option.id)}
                      className={
                        active
                          ? "rounded-[14px] bg-ink px-3 py-1.5 text-[12px] font-semibold text-white"
                          : "rounded-[14px] px-3 py-1.5 text-[12px] font-semibold text-ink/60 transition hover:text-ink"
                      }
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 h-[220px] w-full sm:h-[248px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={series}
                  margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                  barCategoryGap="28%"
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#06060610"
                    strokeDasharray="0"
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: "#797979" }}
                    dy={4}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={44}
                    tick={{ fontSize: 11, fill: "#797979" }}
                    tickFormatter={(value: number) =>
                      metric === "amount" ? compactMoney(value, currency) : `${value}h`
                    }
                  />
                  <Tooltip
                    cursor={{ fill: "#06060608" }}
                    content={<MonthTooltip metric={metric} currency={currency} />}
                  />
                  <Bar
                    dataKey={metric === "amount" ? "total" : "hours"}
                    name={metric === "amount" ? "Earnings" : "Hours"}
                    fill="#e65f2b"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={38}
                    isAnimationActive
                    animationDuration={700}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 flex items-center gap-3 text-[11px] text-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
                {metric === "amount" ? "Payments received" : "Delivered hours"}
              </span>
              <span className="tabular">
                {series.reduce((sum, point) => sum + point.payments, 0)} payments in six months
              </span>
            </p>
          </Card>
        </AnimatedContent>

        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <Card className="flex h-full flex-col p-[18px]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="section-title">Needs a top-up</h3>
              <span className="text-[11px] font-semibold text-muted tabular">
                {stats.outstanding.length}
              </span>
            </div>
            {stats.outstanding.length === 0 ? (
              <div className="mt-4 flex flex-1 flex-col justify-center gap-2 rounded-[16px] border border-dashed border-ink/15 bg-white/25 px-4 py-6 text-center">
                <span className="mx-auto grid size-9 place-items-center rounded-full bg-white text-ok" aria-hidden="true">
                  <Wallet className="size-4" />
                </span>
                <p className="text-[13px] font-semibold text-ink">Every package is covered</p>
                <p className="text-[11.5px] leading-snug text-muted">
                  Balances are purchased hours minus delivered hours.
                </p>
              </div>
            ) : (
              <ul className="mt-3 flex flex-col">
                {stats.outstanding.map(({ student, balance }) => (
                  <li
                    key={student.id}
                    className="flex items-center gap-2.5 border-t border-ink/8 py-2.5 first:border-t-0"
                  >
                    <Avatar name={student.name} color={student.color} size={32} />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/students/${student.id}`}
                        className="block truncate text-[13px] font-semibold text-ink hover:text-brand"
                      >
                        {student.name}
                      </Link>
                      <p className="text-[11.5px] text-muted tabular">
                        {balance <= 0
                          ? `${fmtHours(Math.abs(balance))} owed`
                          : `${fmtHours(balance)} left`}
                      </p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 px-3 text-[12px]"
                      onClick={() => {
                        setPrefill(student.id);
                        setCreating(true);
                      }}
                    >
                      Top up
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </AnimatedContent>
      </div>

      <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.05}>
        <Card className="p-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="section-title">Ledger</h3>
            <div className="flex flex-wrap items-center gap-2">
              <Dropdown
                value={monthFilter}
                options={monthOptions}
                onChange={setMonthFilter}
                ariaLabel="Filter ledger by month"
                menuWidth={190}
              />
              <Dropdown
                value={studentFilter}
                options={studentOptions}
                onChange={setStudentFilter}
                ariaLabel="Filter ledger by student"
                menuWidth={210}
              />
            </div>
          </div>

          {ledger.length === 0 ? (
            <EmptyState
              icon={<BarChart3 className="size-5" aria-hidden="true" />}
              title="Nothing logged for this view"
              description="Payments you record appear here with their package hours and running totals."
              action={
                <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
                  Log a payment
                </Button>
              }
              className="mt-4"
            />
          ) : (
            <>
              {/* desktop table */}
              <div className="mt-4 hidden md:block">
                <div className="grid grid-cols-[92px_minmax(0,1.4fr)_minmax(0,1fr)_70px_92px_minmax(0,1.4fr)_72px] items-center gap-x-3 pb-2 text-[12px] font-semibold text-ink/70">
                  <span>Date</span>
                  <span>Student</span>
                  <span>Method</span>
                  <span className="text-right">Hours</span>
                  <span className="text-right">Amount</span>
                  <span>Note</span>
                  <span className="text-right">Actions</span>
                </div>
                <div className="border-t border-ink/10" />
                <ul>
                  {ledger.map((payment) => {
                    const student = studentById.get(payment.studentId);
                    return (
                      <li
                        key={payment.id}
                        className="group grid h-11 grid-cols-[92px_minmax(0,1.4fr)_minmax(0,1fr)_70px_92px_minmax(0,1.4fr)_72px] items-center gap-x-3 rounded-[10px] text-[13px] transition-colors hover:bg-white/45"
                      >
                        <span className="text-[12.5px] text-ink/75 tabular">{fmtDay(payment.date, { short: true })}</span>
                        <span className="flex min-w-0 items-center gap-2">
                          <Avatar name={student?.name ?? "Unknown"} color={student?.color} size={24} />
                          <span className="truncate font-medium text-ink">
                            {student?.name ?? "Unknown student"}
                          </span>
                        </span>
                        <span className="truncate text-[12.5px] text-ink/75">{payment.method}</span>
                        <span className="text-right text-[12.5px] text-ink/75 tabular">
                          {payment.hoursPurchased ? fmtHours(payment.hoursPurchased) : "—"}
                        </span>
                        <span className="text-right font-semibold text-ink tabular">
                          {fmtMoney(payment.amount, currency)}
                        </span>
                        <span className="truncate text-[12.5px] text-muted" title={payment.note}>
                          {payment.note || "—"}
                        </span>
                        <span className="flex items-center justify-end gap-1">
                          <RowActions
                            label={student?.name ?? "payment"}
                            onEdit={() => setEditing(payment)}
                            onDelete={() => setDeleting(payment)}
                          />
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* mobile cards */}
              <ul className="mt-3 flex flex-col gap-2 md:hidden">
                {ledger.map((payment) => {
                  const student = studentById.get(payment.studentId);
                  return (
                    <li
                      key={payment.id}
                      className="rounded-[14px] border border-ink/8 bg-white/45 p-3"
                    >
                      <div className="flex items-start gap-2.5">
                        <Avatar name={student?.name ?? "Unknown"} color={student?.color} size={32} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-semibold text-ink">
                            {student?.name ?? "Unknown student"}
                          </p>
                          <p className="text-[11.5px] text-muted tabular">
                            {fmtDay(payment.date, { short: true })} · {payment.method}
                            {payment.hoursPurchased ? ` · ${fmtHours(payment.hoursPurchased)}` : ""}
                          </p>
                        </div>
                        <p className="shrink-0 text-[13.5px] font-bold text-ink tabular">
                          {fmtMoney(payment.amount, currency)}
                        </p>
                      </div>
                      {payment.note && (
                        <p className="mt-2 line-clamp-2 text-[11.5px] leading-snug text-muted">
                          {payment.note}
                        </p>
                      )}
                      <div className="mt-2 flex justify-end">
                        <RowActions
                          label={student?.name ?? "payment"}
                          onEdit={() => setEditing(payment)}
                          onDelete={() => setDeleting(payment)}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ink/10 pt-3 text-[12px] text-muted">
                <span>
                  {ledger.length} payment{ledger.length === 1 ? "" : "s"}
                  {monthFilter === "all" ? "" : ` · ${monthLong(monthFilter)}`}
                </span>
                <span className="flex items-center gap-3">
                  <span className="tabular">{fmtHours(totals.hours)} purchased</span>
                  <span className="text-[13px] font-bold text-ink tabular">
                    {fmtMoney(totals.amount, currency)}
                  </span>
                </span>
              </div>
            </>
          )}
        </Card>
      </AnimatedContent>

      <PaymentModal
        open={creating}
        editing={null}
        studentId={prefill || (studentFilter !== "all" ? studentFilter : paramsStudentId ?? "")}
        onClose={closeCreate}
      />
      <PaymentModal
        open={editing !== null}
        editing={editing}
        studentId={editing?.studentId ?? ""}
        onClose={() => setEditing(null)}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this payment?"
        description={
          deleting
            ? `${fmtMoney(deleting.amount, currency)} on ${deleting.date} will be removed from the ledger and the earnings totals.`
            : ""
        }
        onConfirm={() => {
          if (deleting) removePayment(deleting);
        }}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function totalsOf(payments: Payment[]): number {
  return Math.round(payments.reduce((sum, p) => sum + p.amount, 0) * 100) / 100;
}

function compactMoney(value: number, currency: string): string {
  return fmtMoney(value, currency).replace(/,/g, "");
}

function RowActions({
  label,
  onEdit,
  onDelete,
}: {
  label: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit payment for ${label}`}
        title="Edit"
        className="grid size-8 place-items-center rounded-full bg-white/70 text-ink/60 transition hover:bg-white hover:text-ink active:scale-95"
      >
        <Pencil className="size-[14px]" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete payment for ${label}`}
        title="Delete"
        className="grid size-8 place-items-center rounded-full bg-white/70 text-ink/60 transition hover:bg-white hover:text-danger active:scale-95"
      >
        <Trash2 className="size-[14px]" aria-hidden="true" />
      </button>
    </>
  );
}

function StatTile({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card className="flex h-full flex-col gap-2 p-[18px]">
      <p className="truncate text-[13px] text-ink/70">{label}</p>
      <p className="text-[24px] leading-none font-bold tracking-[-0.01em] text-ink tabular">{value}</p>
      <p className="text-[11px] leading-tight text-muted">{hint}</p>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/* Chart tooltip                                                       */
/* ------------------------------------------------------------------ */

function MonthTooltip({
  active,
  payload,
  metric = "amount",
  currency = "USD",
}: {
  active?: boolean;
  payload?: Array<{ payload?: MonthPoint }>;
  metric?: "amount" | "hours";
  currency?: string;
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  return (
    <div className="rounded-[14px] border border-ink/5 bg-white/95 px-3 py-2 shadow-[0_12px_28px_-14px_rgba(6,6,6,0.4)] backdrop-blur-[2px]">
      <p className="text-[11px] font-semibold text-ink">{point.full}</p>
      <p className="mt-0.5 text-[13px] font-bold text-ink tabular">
        {metric === "amount" ? fmtMoney(point.total, currency) : fmtHours(point.hours)}
      </p>
      <p className="text-[10.5px] text-muted tabular">
        {point.payments} payment{point.payments === 1 ? "" : "s"} · {fmtHours(point.hours)} taught
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit modal                                                 */
/* ------------------------------------------------------------------ */

function PaymentModal({
  open,
  editing,
  studentId,
  onClose,
}: {
  open: boolean;
  editing: Payment | null;
  studentId: string;
  onClose: () => void;
}) {
  const { state, addPayment, updatePayment } = useStore();
  const toast = useToast();
  const currency = state.settings.currency;
  const [form, setForm] = useState<PaymentForm>(() => emptyForm(studentId));
  const [errors, setErrors] = useState<{ student?: string; amount?: string }>({});

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        studentId: editing.studentId,
        date: editing.date,
        amount: String(editing.amount),
        method: editing.method,
        hoursPurchased: editing.hoursPurchased ? String(editing.hoursPurchased) : "",
        note: editing.note ?? "",
      });
    } else {
      setForm(emptyForm(studentId));
    }
    setErrors({});
  }, [open, editing, studentId]);

  const patch = (next: Partial<PaymentForm>) => setForm((prev) => ({ ...prev, ...next }));

  const save = () => {
    const nextErrors: { student?: string; amount?: string } = {};
    const amount = Number(form.amount);
    if (!form.studentId) nextErrors.student = "Pick who paid.";
    if (!form.amount.trim() || Number.isNaN(amount) || amount <= 0) {
      nextErrors.amount = "Enter an amount greater than zero.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const hours = form.hoursPurchased.trim() ? Number(form.hoursPurchased) : undefined;
    const values = {
      studentId: form.studentId,
      date: form.date,
      amount: Math.round(amount * 100) / 100,
      method: form.method,
      hoursPurchased: hours !== undefined && !Number.isNaN(hours) ? hours : undefined,
      note: form.note.trim() || undefined,
    };

    toast.promise(
      () => {
        if (editing) updatePayment(editing.id, values);
        else addPayment(values);
        return values.amount;
      },
      {
        loading: editing ? "Saving payment…" : "Logging payment…",
        success: [
          editing ? "Payment updated" : "Payment logged",
          `${fmtMoney(values.amount, currency)} · ${form.date}`,
        ],
      },
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit payment" : "Log a payment"}
      description="Amounts are manual — add the hours bought so balances stay honest."
      size="md"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="brand" size="sm" onClick={save}>
            {editing ? "Save changes" : "Log payment"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Student"
          htmlFor="payment-student"
          required
          error={errors.student}
          className="sm:col-span-2"
        >
          <select
            id="payment-student"
            className="field"
            value={form.studentId}
            aria-invalid={Boolean(errors.student)}
            onChange={(e) => patch({ studentId: e.target.value })}
          >
            <option value="">Pick a student…</option>
            {state.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {fmtMoney(s.hourlyRate, currency)}/h
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Date" htmlFor="payment-date" required>
          <input
            id="payment-date"
            type="date"
            className="field"
            value={form.date}
            onChange={(e) => patch({ date: e.target.value })}
          />
        </FormField>
        <FormField label="Amount" htmlFor="payment-amount" required error={errors.amount}>
          <input
            id="payment-amount"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            className="field tabular"
            value={form.amount}
            placeholder="0.00"
            aria-invalid={Boolean(errors.amount)}
            onChange={(e) => patch({ amount: e.target.value })}
          />
        </FormField>

        <FormField label="Method" htmlFor="payment-method">
          <select
            id="payment-method"
            className="field"
            value={form.method}
            onChange={(e) => patch({ method: e.target.value as PaymentMethod })}
          >
            {PAYMENT_METHODS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Hours purchased" htmlFor="payment-hours" hint="Optional — drives the balance.">
          <input
            id="payment-hours"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.5"
            className="field tabular"
            value={form.hoursPurchased}
            placeholder="8"
            onChange={(e) => patch({ hoursPurchased: e.target.value })}
          />
        </FormField>

        <FormField label="Note" htmlFor="payment-note" className="sm:col-span-2">
          <input
            id="payment-note"
            className="field"
            value={form.note}
            placeholder="Monthly package · 4 weeks"
            onChange={(e) => patch({ note: e.target.value })}
          />
        </FormField>
      </div>
    </Modal>
  );
}
