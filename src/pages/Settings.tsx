import { useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  Check,
  Copy,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Upload,
  UserRound,
} from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import {
  Button,
  Card,
  ConfirmDialog,
  FormField,
  IconButton,
  StatusPill,
} from "@/components/ui/primitives";
import { useToast } from "@/components/ui/ToastProvider";
import { useStore } from "@/lib/store";
import { downloadText, fmtDay, fmtTime, toISODate } from "@/lib/format";
import type { Settings as SettingsShape } from "@/types";

const CURRENCIES: SettingsShape["currency"][] = ["USD", "EUR", "GBP", "AED", "EGP"];

type Draft = {
  tutorName: string;
  tutorRole: string;
  studioName: string;
  email: string;
  defaultHourlyRate: string;
  weeklyTargetHours: string;
  monthlyHoursTarget: string;
  monthlyRevenueTarget: string;
  studentCapacity: string;
  currency: SettingsShape["currency"];
};

const NUMERIC_LABELS: Record<string, string> = {
  defaultHourlyRate: "Default hourly rate",
  weeklyTargetHours: "Weekly target",
  monthlyHoursTarget: "Monthly hours target",
  monthlyRevenueTarget: "Monthly revenue target",
  studentCapacity: "Student capacity",
};

function toDraft(settings: SettingsShape): Draft {
  return {
    tutorName: settings.tutorName,
    tutorRole: settings.tutorRole,
    studioName: settings.studioName,
    email: settings.email,
    defaultHourlyRate: String(settings.defaultHourlyRate),
    weeklyTargetHours: String(settings.weeklyTargetHours),
    monthlyHoursTarget: String(settings.monthlyHoursTarget),
    monthlyRevenueTarget: String(settings.monthlyRevenueTarget),
    studentCapacity: String(settings.studentCapacity),
    currency: settings.currency,
  };
}

function parseNumber(value: string): number {
  if (value.trim() === "") return Number.NaN;
  return Number(value);
}

export function Settings() {
  const { state, updateSettings, regenerateApiKey, exportData, importData, resetData } = useStore();
  const toast = useToast();
  const settings = state.settings;

  const [baseline, setBaseline] = useState(settings);
  const [draft, setDraft] = useState<Draft>(() => toDraft(settings));
  if (baseline !== settings) {
    setBaseline(settings);
    setDraft(toDraft(settings));
  }

  const [revealed, setRevealed] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [importError, setImportError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const initial = useMemo(() => toDraft(settings), [settings]);

  const errors = useMemo(() => {
    const next: Partial<Record<keyof Draft, string>> = {};
    if (!draft.tutorName.trim()) next.tutorName = "Your name is required.";
    if (!draft.studioName.trim()) next.studioName = "Studio name is required.";
    if (!draft.email.trim()) next.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
      next.email = "Enter a valid email address.";
    if (!Number.isFinite(parseNumber(draft.defaultHourlyRate)) || parseNumber(draft.defaultHourlyRate) < 0)
      next.defaultHourlyRate = "Enter a rate of 0 or more.";
    if (!Number.isFinite(parseNumber(draft.weeklyTargetHours)) || parseNumber(draft.weeklyTargetHours) < 0)
      next.weeklyTargetHours = "Enter 0 hours or more.";
    if (!Number.isFinite(parseNumber(draft.monthlyHoursTarget)) || parseNumber(draft.monthlyHoursTarget) < 0)
      next.monthlyHoursTarget = "Enter 0 hours or more.";
    if (!Number.isFinite(parseNumber(draft.monthlyRevenueTarget)) || parseNumber(draft.monthlyRevenueTarget) < 0)
      next.monthlyRevenueTarget = "Enter a target of 0 or more.";
    const capacity = parseNumber(draft.studentCapacity);
    if (!Number.isFinite(capacity) || capacity < 1 || capacity > 100)
      next.studentCapacity = "Capacity must be between 1 and 100.";
    else if (!Number.isInteger(capacity)) next.studentCapacity = "Use a whole number of students.";
    return next;
  }, [draft]);

  const changedKeys = useMemo(
    () =>
      (Object.keys(draft) as (keyof Draft)[]).filter(
        (key) => String(draft[key]) !== String(initial[key]),
      ),
    [draft, initial],
  );
  const dirty = changedKeys.length > 0;
  const invalid = Object.keys(errors).length > 0;

  const apiKey = settings.apiKey;
  const maskedKey = `${apiKey.slice(0, apiKey.lastIndexOf("_") + 1)}••••••••${apiKey.slice(-4)}`;
  const shownKey = revealed ? apiKey : maskedKey;

  const curlSample = `curl -X POST http://localhost:5173/api/entrance-test \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Sara Ali",
    "startLevel": "A2",
    "weeklyHours": 4,
    "weakPoints": ["Listen for detail", "Articles"],
    "strongPoints": ["Speaking fluency"]
  }'`;

  const patch = (next: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...next }));

  const save = () => {
    if (!dirty || invalid) return;
    const changes: Partial<SettingsShape> = {};
    if (draft.currency !== initial.currency) changes.currency = draft.currency;
    if (draft.tutorName !== initial.tutorName) changes.tutorName = draft.tutorName.trim();
    if (draft.tutorRole !== initial.tutorRole) changes.tutorRole = draft.tutorRole.trim();
    if (draft.studioName !== initial.studioName) changes.studioName = draft.studioName.trim();
    if (draft.email !== initial.email) changes.email = draft.email.trim();
    if (draft.defaultHourlyRate !== initial.defaultHourlyRate)
      changes.defaultHourlyRate = parseNumber(draft.defaultHourlyRate);
    if (draft.weeklyTargetHours !== initial.weeklyTargetHours)
      changes.weeklyTargetHours = parseNumber(draft.weeklyTargetHours);
    if (draft.monthlyHoursTarget !== initial.monthlyHoursTarget)
      changes.monthlyHoursTarget = parseNumber(draft.monthlyHoursTarget);
    if (draft.monthlyRevenueTarget !== initial.monthlyRevenueTarget)
      changes.monthlyRevenueTarget = parseNumber(draft.monthlyRevenueTarget);
    if (draft.studentCapacity !== initial.studentCapacity)
      changes.studentCapacity = Math.round(parseNumber(draft.studentCapacity));
    toast.promise(
      () => updateSettings(changes),
      {
        loading: "Saving changes…",
        success: () => [
          "Settings saved",
          changedKeys.length === 1
            ? `${NUMERIC_LABELS[changedKeys[0]] ?? "1 field"} updated on this device.`
            : `${changedKeys.length} fields updated on this device.`,
        ],
        error: "Could not save — please try again.",
      },
    );
  };

  const copy = async (text: string, which: "key" | "curl") => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "key") {
        setCopiedKey(true);
        window.setTimeout(() => setCopiedKey(false), 1600);
      } else {
        setCopiedCurl(true);
        window.setTimeout(() => setCopiedCurl(false), 1600);
      }
      toast.notify(
        which === "key" ? "API key copied" : "Request copied",
        "Paste it into the entrance-test app.",
      );
    } catch {
      toast.notify(
        "Clipboard unavailable",
        "Your browser blocked the clipboard — select the text and copy it manually.",
      );
    }
  };

  const regenerate = () => {
    const created = regenerateApiKey();
    setRevealed(false);
    toast.notify(
      "New API key generated",
      `Keys ending ${created.slice(-4)} is live — the old one stops working.`,
    );
  };

  const onExport = () => {
    const filename = `lingua-backup-${toISODate(new Date())}.json`;
    downloadText(filename, exportData());
    toast.notify("Backup downloaded", `${state.students.length} students, ${state.payments.length} payments.`);
  };

  const onImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    let text = "";
    try {
      text = await file.text();
    } catch {
      setImportError("That file could not be read. Try exporting again and re-importing.");
      toast.notify("Import failed", "That file could not be read.");
      return;
    }
    const result = importData(text);
    if (result.ok) {
      setImportError("");
      toast.notify("Backup imported", "Students, sessions, payments and settings were replaced.");
    } else {
      setImportError(result.error);
      toast.notify("Import failed", result.error);
    }
  };

  const onReset = () => {
    resetData();
    setImportError("");
    toast.notify(
      "Studio cleared",
      "Students, sessions, payments and materials were removed. Settings were reset too.",
    );
  };

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[68ch]">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="card-title leading-tight">Settings</h2>
              {dirty && (
                <StatusPill tone="warn" className="h-[22px] text-[11px]">
                  Unsaved changes
                </StatusPill>
              )}
            </div>
            <p className="mt-1.5 text-sm text-muted">
              Your studio, targets, and the key the entrance-test app will use.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmReset(true)}
              className="text-danger"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Clear all data
            </Button>
            <Button variant="brand" size="sm" onClick={save} disabled={!dirty || invalid}>
              Save changes
            </Button>
          </div>
        </div>
      </AnimatedContent>

      <form
        className="grid gap-5 lg:grid-cols-2 lg:gap-[30px]"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.03} className="min-w-0">
          <Card className="flex h-full flex-col p-[18px]">
            <SectionHeading
              icon={<UserRound className="size-[15px]" aria-hidden="true" />}
              title="Tutor profile"
              description="Shown on study plans and exports."
            />
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <FormField label="Your name" htmlFor="tutor-name" required error={errors.tutorName}>
                <input
                  id="tutor-name"
                  className="field"
                  value={draft.tutorName}
                  onChange={(e) => patch({ tutorName: e.target.value })}
                  aria-invalid={Boolean(errors.tutorName)}
                  autoComplete="name"
                />
              </FormField>
              <FormField label="Role" htmlFor="tutor-role" hint="e.g. English tutor">
                <input
                  id="tutor-role"
                  className="field"
                  value={draft.tutorRole}
                  onChange={(e) => patch({ tutorRole: e.target.value })}
                />
              </FormField>
              <FormField label="Studio name" htmlFor="studio-name" required error={errors.studioName}>
                <input
                  id="studio-name"
                  className="field"
                  value={draft.studioName}
                  onChange={(e) => patch({ studioName: e.target.value })}
                  aria-invalid={Boolean(errors.studioName)}
                />
              </FormField>
              <FormField label="Email" htmlFor="studio-email" required error={errors.email}>
                <input
                  id="studio-email"
                  className="field"
                  type="email"
                  value={draft.email}
                  onChange={(e) => patch({ email: e.target.value })}
                  aria-invalid={Boolean(errors.email)}
                  autoComplete="email"
                />
              </FormField>
            </div>
          </Card>
        </AnimatedContent>

        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.07} className="min-w-0">
          <Card className="flex h-full flex-col p-[18px]">
            <SectionHeading
              icon={<ShieldCheck className="size-[15px]" aria-hidden="true" />}
              title="Rates &amp; targets"
              description="Used by new students and the dashboard progress bars."
            />
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <FormField
                label={`Default hourly rate (${draft.currency})`}
                htmlFor="hourly-rate"
                error={errors.defaultHourlyRate}
              >
                <input
                  id="hourly-rate"
                  className="field tabular"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.defaultHourlyRate}
                  onChange={(e) => patch({ defaultHourlyRate: e.target.value })}
                  aria-invalid={Boolean(errors.defaultHourlyRate)}
                />
              </FormField>
              <FormField label="Currency" htmlFor="currency">
                <select
                  id="currency"
                  className="field"
                  value={draft.currency}
                  onChange={(e) => patch({ currency: e.target.value as SettingsShape["currency"] })}
                >
                  {CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="Weekly target hours" htmlFor="weekly-hours" error={errors.weeklyTargetHours}>
                <input
                  id="weekly-hours"
                  className="field tabular"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.weeklyTargetHours}
                  onChange={(e) => patch({ weeklyTargetHours: e.target.value })}
                  aria-invalid={Boolean(errors.weeklyTargetHours)}
                />
              </FormField>
              <FormField label="Monthly hours target" htmlFor="monthly-hours" error={errors.monthlyHoursTarget}>
                <input
                  id="monthly-hours"
                  className="field tabular"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.monthlyHoursTarget}
                  onChange={(e) => patch({ monthlyHoursTarget: e.target.value })}
                  aria-invalid={Boolean(errors.monthlyHoursTarget)}
                />
              </FormField>
              <FormField label="Monthly revenue target" htmlFor="monthly-revenue" error={errors.monthlyRevenueTarget}>
                <input
                  id="monthly-revenue"
                  className="field tabular"
                  type="number"
                  min={0}
                  step={50}
                  value={draft.monthlyRevenueTarget}
                  onChange={(e) => patch({ monthlyRevenueTarget: e.target.value })}
                  aria-invalid={Boolean(errors.monthlyRevenueTarget)}
                />
              </FormField>
              <FormField label="Student capacity" htmlFor="capacity" hint="1–100 active students" error={errors.studentCapacity}>
                <input
                  id="capacity"
                  className="field tabular"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={draft.studentCapacity}
                  onChange={(e) => patch({ studentCapacity: e.target.value })}
                  aria-invalid={Boolean(errors.studentCapacity)}
                />
              </FormField>
            </div>
          </Card>
        </AnimatedContent>
      </form>

      <AnimatedContent trigger="scroll" distance={18} duration={0.5} threshold={0.04}>
        <Card className="p-[18px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              icon={<KeyRound className="size-[15px]" aria-hidden="true" />}
              title="Entrance-test API key"
              description="The future local entrance-test app posts results to Lingua using this key."
            />
            <StatusPill tone="ok">Ready now</StatusPill>
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <label htmlFor="api-key" className="text-xs font-semibold text-ink/75">
              Key
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id="api-key"
                readOnly
                value={shownKey}
                spellCheck={false}
                onFocus={(e) => e.currentTarget.select()}
                className="field min-w-0 flex-1 font-mono text-[12.5px] tracking-[0.01em]"
                aria-describedby="api-key-hint"
              />
              <div className="flex shrink-0 items-center gap-1.5">
                <Button variant="secondary" size="sm" onClick={() => setRevealed((v) => !v)}>
                  {revealed ? (
                    <EyeOff className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="size-3.5" aria-hidden="true" />
                  )}
                  {revealed ? "Hide" : "Show"}
                </Button>
                <Button variant="secondary" size="sm" onClick={() => void copy(apiKey, "key")}>
                  {copiedKey ? (
                    <Check className="size-3.5 text-ok" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {copiedKey ? "Copied" : "Copy"}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConfirmRegen(true)}>
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Regenerate
                </Button>
              </div>
            </div>
            <p id="api-key-hint" className="text-[11.5px] text-muted">
              {settings.keyCreatedAt
                ? `Created ${fmtDay(settings.keyCreatedAt)}, ${fmtTime(settings.keyCreatedAt)}`
                : "Generated on this device"}{" "}
              · stored only in this browser. Regenerating replaces the key and the old one stops
              working.
            </p>
          </div>

          <div className="mt-4 rounded-[12px] border border-ink/10 bg-white/60">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/[0.07] px-3 py-2">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ink/60">
                <IconButton label="Copy request" onClick={() => void copy(curlSample, "curl")} className="size-7">
                  {copiedCurl ? (
                    <Check className="size-3.5 text-ok" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </IconButton>
                POST /api/entrance-test
              </span>
              <Button variant="ghost" size="sm" className="h-7 px-2 text-[11.5px]" onClick={() => void copy(curlSample, "curl")}>
                {copiedCurl ? "Copied" : "Copy request"}
              </Button>
            </div>
            <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-ink/80">
              {curlSample}
            </pre>
          </div>
          <p className="mt-2.5 max-w-[70ch] text-[11.5px] text-muted">
            The ingest endpoint ships with the entrance-test app — Lingua itself does not run a server.
            Your key is generated now and stored locally, so the app can be connected as soon as it
            arrives.
          </p>
        </Card>
      </AnimatedContent>

      <AnimatedContent trigger="scroll" distance={18} duration={0.5} delay={0.05} threshold={0.04}>
        <Card className="p-[18px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SectionHeading
              icon={<Database className="size-[15px]" aria-hidden="true" />}
              title="Data"
              description="Everything lives in this browser. Export before clearing site data."
            />
            <StatusPill tone="neutral" className="tabular">
              {state.students.length} students · {state.sessions.length} sessions · {state.payments.length} payments
            </StatusPill>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onExport}>
              <Download className="size-3.5" aria-hidden="true" />
              Export backup
            </Button>
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="size-3.5" aria-hidden="true" />
              Import backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Choose a Lingua backup file"
              onChange={(e) => void onImportFile(e)}
            />
            <Button variant="danger" size="sm" className="ml-auto" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Clear all data
            </Button>
          </div>

          {importError && (
            <p role="alert" className="mt-3 rounded-[10px] bg-[#ee201c14] px-3 py-2 text-[12px] font-medium text-danger">
              {importError}
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-ink/[0.07] pt-3 sm:grid-cols-4">
            <DataStat label="Students" value={String(state.students.length)} />
            <DataStat label="Sessions" value={String(state.sessions.length)} />
            <DataStat label="Payments" value={String(state.payments.length)} />
            <DataStat label="Plans" value={String(state.plans.length)} />
          </dl>
        </Card>
      </AnimatedContent>

      <ConfirmDialog
        open={confirmReset}
        title="Clear all studio data?"
        description="Every student, session, payment, trial, material and plan will be deleted, and your settings will be reset to their defaults. Export a backup first if you want to keep this data."
        confirmLabel="Clear studio"
        onConfirm={onReset}
        onClose={() => setConfirmReset(false)}
      />

      <ConfirmDialog
        open={confirmRegen}
        title="Regenerate the API key?"
        description="The entrance-test app will stop working with the old key the moment a new one is issued. Anything already using the current key must be updated."
        confirmLabel="Issue a new key"
        tone="brand"
        onConfirm={regenerate}
        onClose={() => setConfirmRegen(false)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
      <span
        className="mt-0.5 grid size-[26px] shrink-0 place-items-center rounded-[9px] bg-white text-ink/70 shadow-pill"
        aria-hidden="true"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <h3 className="section-title">{title}</h3>
        {description && <p className="mt-0.5 text-[11.5px] text-muted">{description}</p>}
      </div>
    </div>
  );
}

function DataStat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0">
      <dd className="text-[16px] leading-tight font-semibold text-ink tabular">{value}</dd>
      <dt className="truncate text-[11px] text-muted" title={label}>
        {label}
        {hint ? ` · ${hint}` : ""}
      </dt>
    </div>
  );
}
