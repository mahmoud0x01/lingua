import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  ChevronDown,
  Download,
  Menu,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  TriangleAlert,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";
import {
  daysBetween,
  downloadText,
  firstName,
  fmtDaySmart,
  parseLocalDate,
} from "@/lib/format";
import { pendingMaterialsFor, studentBalanceHours, todaySessions } from "@/lib/selectors";
import { Avatar } from "@/components/ui/primitives";

function useOutsideClose(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, open, close]);
}

interface Alert {
  id: string;
  title: string;
  detail: string;
  to: string;
  tone: "danger" | "warn" | "brand" | "info";
}

const TONE_DOT: Record<Alert["tone"], string> = {
  danger: "#ee201c",
  warn: "#dfa510",
  brand: "#e65f2b",
  info: "#2b5ce6",
};

function useAlerts(): Alert[] {
  const { state } = useStore();
  return useMemo(() => {
    const now = new Date();
    const alerts: Alert[] = [];

    for (const session of todaySessions(state, now)) {
      if (session.status === "completed") continue;
      const student = state.students.find((s) => s.id === session.studentId);
      if (!student) continue;
      const pending = pendingMaterialsFor(state.materials, student.id, now);
      if (pending.length > 0) {
        alerts.push({
          id: `prep-${session.id}`,
          title: `${firstName(student.name)} · ${pending[0].title}`,
          detail: `${pending.length} material${pending.length === 1 ? "" : "s"} still to prepare for today's session`,
          to: "/materials",
          tone: "danger",
        });
      }
    }

    for (const trial of state.trials) {
      if (trial.status !== "completed") continue;
      alerts.push({
        id: `trial-${trial.id}`,
        title: `Follow up with ${trial.name}`,
        detail: `Trial on ${fmtDaySmart(trial.date, now)} — send the plan and package options`,
        to: "/trials",
        tone: "warn",
      });
    }

    for (const student of state.students) {
      if (student.status === "completed") continue;
      const balance = studentBalanceHours(state, student.id);
      if (balance < 1) {
        alerts.push({
          id: `balance-${student.id}`,
          title: `${firstName(student.name)} is low on paid hours`,
          detail:
            balance <= 0
              ? "No paid hours left — log the next package"
              : `${balance} h left in the current package`,
          to: "/payments",
          tone: "brand",
        });
      }
    }

    const upcoming = state.trials.filter((t) => t.status === "scheduled");
    for (const trial of upcoming) {
      const days = daysBetween(now, parseLocalDate(trial.date));
      if (days >= 0 && days <= 3) {
        alerts.push({
          id: `trial-soon-${trial.id}`,
          title: `Trial with ${trial.name}`,
          detail: `${fmtDaySmart(trial.date, now)}${trial.time ? ` at ${trial.time}` : ""} — confirm and prep a level check`,
          to: "/trials",
          tone: "info",
        });
      }
    }

    return alerts.slice(0, 6);
  }, [state]);
}

export function Topbar({
  title,
  onOpenMenu,
  onOpenPalette,
}: {
  title: string;
  onOpenMenu: () => void;
  onOpenPalette: () => void;
}) {
  const { state, exportData } = useStore();
  const navigate = useNavigate();
  const alerts = useAlerts();
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useOutsideClose(bellRef, bellOpen, () => setBellOpen(false));
  useOutsideClose(userRef, userOpen, () => setUserOpen(false));

  const { tutorName, tutorRole } = state.settings;
  // A brand-new studio has no profile yet, so the avatar and menu need a neutral fallback.
  const hasName = tutorName.trim() !== "";
  const displayName = hasName ? tutorName : "Your profile";
  const displayRole = tutorRole.trim();

  return (
    <header className="flex flex-col gap-3 pt-4 sm:pt-5 lg:pt-[23px]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/80 text-ink transition hover:bg-white lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
          <h1 className="page-title truncate text-[24px] sm:text-[28px] lg:text-[32px]">{title}</h1>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* search → command palette */}
          <button
            type="button"
            onClick={onOpenPalette}
            className="group hidden h-12 w-[336px] items-center gap-2.5 rounded-[55px] bg-white pl-5 pr-4 text-left shadow-none transition hover:bg-[#fffdfb] md:flex"
            aria-label="Search students, sessions and actions"
          >
            <Search className="size-4 shrink-0 text-ink/45" strokeWidth={1.8} aria-hidden="true" />
            <span className="flex-1 truncate text-[13px] text-ink/40">Search for anything…</span>
            <kbd className="hidden items-center gap-0.5 rounded-md border border-ink/10 bg-[#faf6f2] px-1.5 py-0.5 text-[10px] font-semibold text-ink/40 lg:inline-flex">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Search"
            className="grid size-12 place-items-center rounded-[55px] bg-white text-ink/70 transition hover:text-ink md:hidden"
          >
            <Search className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </button>

          {/* notifications */}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              onClick={() => setBellOpen((v) => !v)}
              aria-label={`Notifications${alerts.length ? ` (${alerts.length})` : ""}`}
              aria-expanded={bellOpen}
              className="relative grid size-12 place-items-center rounded-[55px] bg-white text-ink/70 transition hover:text-ink"
            >
              <Bell className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
              {alerts.length > 0 && (
                <span
                  className="absolute top-2.5 right-2.5 size-2 rounded-full bg-brand ring-2 ring-white"
                  aria-hidden="true"
                />
              )}
            </button>
            <AnimatePresence>
              {bellOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.99 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute top-[calc(100%+10px)] right-0 z-50 w-[320px] rounded-[20px] border border-ink/5 bg-white p-2 shadow-pop"
                >
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <p className="text-[13px] font-bold text-ink">Needs your attention</p>
                    <span className="text-[10px] font-semibold text-muted">{alerts.length} items</span>
                  </div>
                  {alerts.length === 0 ? (
                    <p className="rounded-[14px] bg-[#f8f3ef] px-3 py-4 text-[12.5px] text-muted">
                      Everything is prepared and paid. Enjoy the calm.
                    </p>
                  ) : (
                    <ul className="max-h-[320px] overflow-y-auto">
                      {alerts.map((alert) => (
                        <li key={alert.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setBellOpen(false);
                              navigate(alert.to);
                            }}
                            className="flex w-full items-start gap-2.5 rounded-[14px] px-2 py-2.5 text-left transition hover:bg-[#f8f3ef]"
                          >
                            <span
                              className="mt-1.5 size-2 shrink-0 rounded-full"
                              style={{ backgroundColor: TONE_DOT[alert.tone] }}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
                              <span className="block truncate text-[12.5px] font-semibold text-ink">
                                {alert.title}
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">
                                {alert.detail}
                              </span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* user */}
          <div className="relative" ref={userRef}>
            <button
              type="button"
              onClick={() => setUserOpen((v) => !v)}
              aria-label={hasName ? `Account menu for ${tutorName}` : "Account menu"}
              aria-expanded={userOpen}
              className={cn(
                "flex h-12 items-center gap-2 rounded-[24px] bg-white p-1 pr-2.5 text-left transition hover:bg-[#fffdfb]",
                "sm:min-w-[195px]",
              )}
            >
              {hasName ? (
                <Avatar name={tutorName} color="#f0c274" size={36} />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-grid size-9 shrink-0 place-items-center rounded-full bg-[#f0c274] text-[#1b1220]"
                >
                  <User className="size-4" strokeWidth={1.8} />
                </span>
              )}
              <span className="hidden min-w-0 flex-1 sm:block">
                <span className="block truncate text-[12px] leading-tight font-semibold text-[#292d32]">
                  {displayName}
                </span>
                {displayRole && (
                  <span className="block truncate text-[10.5px] leading-tight text-[#292d32]/45">
                    {displayRole}
                  </span>
                )}
              </span>
              <ChevronDown
                className={cn("hidden size-3.5 shrink-0 text-ink/50 transition-transform sm:block", userOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence>
              {userOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.99 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute top-[calc(100%+10px)] right-0 z-50 w-[236px] rounded-[20px] border border-ink/5 bg-white p-1.5 shadow-pop"
                >
                  <div className={cn("px-2.5 pt-1 pb-2", hasName && "sm:hidden")}>
                    <p className="truncate text-[13px] font-semibold text-ink">{displayName}</p>
                    {displayRole ? (
                      <p className="truncate text-[11px] text-muted">{displayRole}</p>
                    ) : (
                      !hasName && (
                        <Link
                          to="/settings"
                          onClick={() => setUserOpen(false)}
                          className="block truncate text-[11px] text-muted transition hover:text-ink/80"
                        >
                          Set your name in Settings
                        </Link>
                      )
                    )}
                  </div>
                  <Link
                    to="/settings"
                    onClick={() => setUserOpen(false)}
                    className="flex items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-[13px] text-ink/85 transition hover:bg-[#f6f1ed]"
                  >
                    <SettingsIcon className="size-4 text-ink/55" aria-hidden="true" />
                    Profile & settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserOpen(false);
                      downloadText(
                        `lingua-backup-${new Date().toISOString().slice(0, 10)}.json`,
                        exportData(),
                      );
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-left text-[13px] text-ink/85 transition hover:bg-[#f6f1ed]"
                  >
                    <Download className="size-4 text-ink/55" aria-hidden="true" />
                    Export backup
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUserOpen(false);
                      onOpenPalette();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-left text-[13px] text-ink/85 transition hover:bg-[#f6f1ed]"
                  >
                    <Sparkles className="size-4 text-ink/55" aria-hidden="true" />
                    Command menu
                    <kbd className="ml-auto rounded border border-ink/10 bg-[#faf6f2] px-1 text-[10px] text-ink/40">
                      ⌘K
                    </kbd>
                  </button>
                  {alerts.length > 0 && (
                    <p className="mt-1 flex items-center gap-1.5 rounded-[12px] bg-[#ee201c0f] px-2.5 py-2 text-[11px] text-[#b4251f]">
                      <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
                      {alerts.length} item{alerts.length === 1 ? "" : "s"} need attention
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <div className="border-b border-ink/[0.08]" />
    </header>
  );
}
