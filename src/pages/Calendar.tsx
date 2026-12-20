import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarDays, Check, ChevronLeft, ChevronRight } from "lucide-react";
import AnimatedContent from "@/components/reactbits/AnimatedContent";
import { Button, Card, EmptyState, IconButton, StatusPill } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { PILL_TONE_HEX, SESSION_STATUS_META, TRIAL_STATUS_META } from "@/lib/labels";
import type { PillTone } from "@/lib/labels";
import {
  addDays,
  fmtDay,
  fmtDuration,
  fmtHours,
  fmtTime,
  fmtWeekday,
  pad2,
  parseLocalDate,
  toISODate,
} from "@/lib/format";
import { busiestDay, calendarEvents, groupByDay, monthMatrix, weekDays } from "@/lib/calendar";
import type { CalendarDay, CalendarEvent } from "@/lib/calendar";
import type { SessionStatus, TrialStatus } from "@/types";
import { cn } from "@/lib/utils";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const VIEWS = ["month", "week"] as const;
type View = (typeof VIEWS)[number];
const MAX_CELL_EVENTS = 3;

function dateFromParam(raw: string | null): Date | null {
  if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const parsed = parseLocalDate(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function inMonthOf(d: Date, anchor: Date): boolean {
  return d.getFullYear() === anchor.getFullYear() && d.getMonth() === anchor.getMonth();
}

function timeLabel(event: CalendarEvent): string {
  if (event.minutes === null) return "—";
  const h = Math.floor(event.minutes / 60);
  const m = event.minutes % 60;
  return fmtTime(`${event.date}T${pad2(h)}:${pad2(m)}`);
}

function statusOf(event: CalendarEvent): { label: string; tone: PillTone } {
  return event.kind === "session"
    ? SESSION_STATUS_META[event.status as SessionStatus]
    : TRIAL_STATUS_META[event.status as TrialStatus];
}

/** Cancelled, missed and lost rows stay readable but step back. */
function isDimmed(event: CalendarEvent): boolean {
  if (event.kind === "session") return event.status === "cancelled" || event.status === "no_show";
  return event.status === "lost";
}

function isDone(event: CalendarEvent): boolean {
  return event.kind === "session" && event.status === "completed";
}

export function Calendar() {
  const { state } = useStore();
  const [params] = useSearchParams();
  const today = useMemo(() => new Date(), []);
  const events = useMemo(() => calendarEvents(state), [state]);
  const byDay = useMemo(() => groupByDay(events), [events]);

  const [anchor, setAnchor] = useState<Date>(() => startOfMonth(dateFromParam(params.get("date")) ?? today));
  // The anchor already points at today's month, so "today when it is visible,
  // otherwise the 1st" collapses to today unless ?date= moved us elsewhere.
  const [selectedIso, setSelectedIso] = useState<string>(() => {
    const flagged = dateFromParam(params.get("date"));
    return toISODate(flagged ?? today);
  });
  const [view, setView] = useState<View>("month");

  const matrix = useMemo(() => monthMatrix(anchor, today), [anchor, today]);
  const week = useMemo(() => weekDays(anchor, today), [anchor, today]);

  const stats = useMemo(() => {
    const ofMonth = events.filter((event) => inMonthOf(parseLocalDate(event.date), anchor));
    const lessons = ofMonth.filter((event) => event.kind === "session");
    return {
      lessons: lessons.length,
      hours: lessons
        .filter((event) => event.status !== "cancelled")
        .reduce((sum, event) => sum + event.durationMin / 60, 0),
      trials: ofMonth.filter((event) => event.kind === "trial").length,
      busiest: busiestDay(events, anchor.getMonth(), anchor.getFullYear()),
    };
  }, [events, anchor]);

  const periodLabel =
    view === "month"
      ? anchor.toLocaleDateString("en-US", { month: "long", year: "numeric" })
      : `${fmtDay(week[0].iso, { short: true })} – ${fmtDay(week[6].iso, { short: true })}`;

  const selectableIso = (monthStart: Date) =>
    toISODate(inMonthOf(today, monthStart) ? today : monthStart);

  const step = (direction: -1 | 1) => {
    if (view === "month") {
      const next = new Date(anchor.getFullYear(), anchor.getMonth() + direction, 1);
      setAnchor(next);
      setSelectedIso(selectableIso(next));
      return;
    }
    const next = addDays(anchor, direction * 7);
    setAnchor(next);
    setSelectedIso(toISODate(next));
  };

  const goToday = () => {
    setAnchor(view === "month" ? startOfMonth(today) : today);
    setSelectedIso(toISODate(today));
  };

  const changeView = (next: View) => {
    if (next === view) return;
    // A week needs a real weekday to sit on, so carry the selected day across.
    setAnchor(next === "week" ? parseLocalDate(selectedIso) : startOfMonth(anchor));
    setView(next);
  };

  const selectedEvents = byDay.get(selectedIso) ?? [];
  const busiest = stats.busiest;

  return (
    <div className="flex flex-col gap-5 lg:gap-[30px]">
      <AnimatedContent trigger="mount" distance={18} duration={0.5}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.1em] text-muted uppercase">Schedule</p>
            <p className="mt-1 text-[13px] text-muted">Every lesson and trial on one page.</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" size="md" onClick={goToday}>
              Today
            </Button>
            <div className="flex min-w-0 items-center gap-0.5 rounded-full bg-white/70 p-1 shadow-pill">
              <IconButton
                label={view === "month" ? "Previous month" : "Previous week"}
                onClick={() => step(-1)}
                className="size-8 bg-transparent hover:bg-white"
              >
                <ChevronLeft className="size-4" strokeWidth={2.4} aria-hidden="true" />
              </IconButton>
              <span
                aria-live="polite"
                className="min-w-0 max-w-[160px] truncate px-1 text-[12.5px] font-semibold text-ink tabular"
              >
                {periodLabel}
              </span>
              <IconButton
                label={view === "month" ? "Next month" : "Next week"}
                onClick={() => step(1)}
                className="size-8 bg-transparent hover:bg-white"
              >
                <ChevronRight className="size-4" strokeWidth={2.4} aria-hidden="true" />
              </IconButton>
            </div>
            <div
              role="group"
              aria-label="Calendar view"
              className="flex items-center gap-0.5 rounded-full bg-white/70 p-1 shadow-pill"
            >
              {VIEWS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={view === option}
                  onClick={() => changeView(option)}
                  className={cn(
                    "h-7 rounded-full px-2.5 text-[12.5px] font-semibold transition-colors",
                    view === option ? "bg-ink text-white" : "text-ink/65 hover:text-ink",
                  )}
                >
                  {option === "month" ? "Month" : "Week"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </AnimatedContent>

      <section aria-label="Calendar numbers" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.02}>
          <StatTile
            label="Lessons"
            value={String(stats.lessons)}
            hint="Sessions on the calendar"
            accent={PILL_TONE_HEX.info}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.06}>
          <StatTile
            label="Teaching hours"
            value={fmtHours(stats.hours)}
            hint="Booked in this month"
            accent={PILL_TONE_HEX.ok}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.1}>
          <StatTile
            label="Trials"
            value={String(stats.trials)}
            hint="Trial lessons"
            accent={PILL_TONE_HEX.brand}
          />
        </AnimatedContent>
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.14}>
          <StatTile
            label="Busiest day"
            value={busiest ? `${fmtWeekday(busiest.iso)} ${parseLocalDate(busiest.iso).getDate()}` : "—"}
            hint={busiest ? `${fmtHours(busiest.hours)} booked` : "No lessons this month"}
            accent={PILL_TONE_HEX.warn}
          />
        </AnimatedContent>
      </section>

      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] gap-5 lg:gap-[30px]",
          // The day panel is a companion, not a sidebar: at 300px it took a
          // fifth of the content width away from a table that has seven
          // columns of names to fit. It gets the width it needs and no more.
          view === "month" && "xl:grid-cols-[minmax(0,1fr)_268px]",
        )}
      >
        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.08} className="min-w-0">
          {view === "month" ? (
            <MonthGrid
              matrix={matrix}
              byDay={byDay}
              caption={periodLabel}
              selectedIso={selectedIso}
              onSelect={setSelectedIso}
            />
          ) : (
            <WeekGrid days={week} byDay={byDay} selectedIso={selectedIso} onSelect={setSelectedIso} />
          )}
        </AnimatedContent>

        <AnimatedContent trigger="mount" distance={18} duration={0.5} delay={0.12} className="min-w-0">
          <DayPanel iso={selectedIso} events={selectedEvents} />
        </AnimatedContent>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function MonthGrid({
  matrix,
  byDay,
  caption,
  selectedIso,
  onSelect,
}: {
  matrix: CalendarDay[][];
  byDay: Map<string, CalendarEvent[]>;
  caption: string;
  selectedIso: string;
  onSelect: (iso: string) => void;
}) {
  return (
    <Card className="min-w-0 p-[18px]">
      <table className="w-full table-fixed border-separate border-spacing-0">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {WEEKDAY_LABELS.map((label) => (
              <th
                key={label}
                scope="col"
                className="pb-2 text-[10.5px] font-semibold tracking-[0.06em] text-muted uppercase"
              >
                <span className="hidden sm:inline">{label}</span>
                <span aria-hidden="true" className="sm:hidden">
                  {label[0]}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row) => (
            <tr key={row[0].iso}>
              {row.map((day) => (
                <DayCell
                  key={day.iso}
                  day={day}
                  events={byDay.get(day.iso) ?? []}
                  selected={selectedIso === day.iso}
                  onSelect={onSelect}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function DayCell({
  day,
  events,
  selected,
  onSelect,
}: {
  day: CalendarDay;
  events: CalendarEvent[];
  selected: boolean;
  onSelect: (iso: string) => void;
}) {
  const shown = events.slice(0, MAX_CELL_EVENTS);
  const hidden = events.length - shown.length;
  const dayNumber = day.date.getDate();
  const spoken = `${fmtWeekday(day.iso, "long")} ${dayNumber} ${day.date.toLocaleDateString("en-US", { month: "long" })}`;

  return (
    <td className="min-w-0 p-[3px] align-top">
      <div
        onClick={() => onSelect(day.iso)}
        className={cn(
          "flex min-h-[76px] min-w-0 flex-col gap-1 overflow-hidden rounded-[10px] p-1.5 transition-colors lg:min-h-[104px]",
          selected ? "bg-white shadow-pill ring-2 ring-brand/40" : "hover:bg-white/45",
          !day.inMonth && "opacity-[0.55]",
        )}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(day.iso);
          }}
          aria-label={`Show ${spoken}`}
          aria-current={selected ? "date" : undefined}
          className={cn(
            "grid size-6 shrink-0 place-items-center self-start rounded-full text-[12px] font-semibold tabular transition-colors",
            day.isToday ? "bg-ink text-white" : "text-ink/80 hover:bg-ink/10",
          )}
        >
          {dayNumber}
        </button>

        {shown.length > 0 && (
          <>
            {/* Below sm a cell is ~53px wide, which fits three letters of a name
                and nothing else. So the phone gets a density view — one dot per
                booked item — and the day panel underneath carries the detail. */}
            <div className="flex flex-wrap items-center gap-[3px] px-[3px] sm:hidden" aria-hidden="true">
              {shown.map((event) => (
                <span
                  key={`${event.kind}-${event.id}-dot`}
                  className="size-[5px] rounded-full"
                  style={{ backgroundColor: event.color, opacity: isDimmed(event) ? 0.45 : 1 }}
                />
              ))}
              {hidden > 0 && <span className="text-[9px] leading-none font-semibold text-ink/45">+{hidden}</span>}
            </div>

            <ul className="hidden min-w-0 flex-col gap-[2px] sm:flex">
              {shown.map((event) => (
                <li key={`${event.kind}-${event.id}`} className="min-w-0">
                  <CellEventRow event={event} />
                </li>
              ))}
            </ul>
          </>
        )}

        {hidden > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(day.iso);
            }}
            className="hidden self-start rounded-[5px] px-[3px] text-[10px] font-semibold text-ink/55 transition-colors hover:text-ink sm:block"
          >
            +{hidden} more
          </button>
        )}
      </div>
    </td>
  );
}

function CellEventRow({ event }: { event: CalendarEvent }) {
  const dimmed = isDimmed(event);
  return (
    <Link
      to={event.href}
      title={`${timeLabel(event)} · ${event.title}`}
      className={cn(
        "flex min-w-0 items-center gap-1 rounded-[5px] px-[3px] py-[1px] transition-colors hover:bg-white/70",
        dimmed && "opacity-[0.55]",
      )}
    >
      <span
        className="h-2.5 w-[3px] shrink-0 rounded-full"
        style={{ backgroundColor: event.color }}
        aria-hidden="true"
      />
      <span className="hidden shrink-0 text-[10px] leading-none text-ink/55 tabular sm:inline">
        {timeLabel(event)}
      </span>
      <span
        className={cn(
          "min-w-0 truncate text-[11px] leading-tight font-medium",
          event.kind === "trial" ? "text-brand" : "text-ink",
          dimmed && "line-through",
        )}
      >
        {event.title}
      </span>
      {isDone(event) && (
        <Check
          className="hidden size-2.5 shrink-0 text-ok/80 sm:block"
          strokeWidth={3}
          aria-hidden="true"
        />
      )}
    </Link>
  );
}

function WeekGrid({
  days,
  byDay,
  selectedIso,
  onSelect,
}: {
  days: CalendarDay[];
  byDay: Map<string, CalendarEvent[]>;
  selectedIso: string;
  onSelect: (iso: string) => void;
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
      {days.map((day) => {
        const rows = byDay.get(day.iso) ?? [];
        const selected = selectedIso === day.iso;
        return (
          <Card
            key={day.iso}
            className={cn(
              "flex min-w-0 flex-col gap-2 p-3",
              selected && "bg-white/60 ring-2 ring-brand/40",
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(day.iso)}
              aria-current={selected ? "date" : undefined}
              aria-label={`Show ${fmtWeekday(day.iso, "long")} ${day.date.getDate()}`}
              className="flex min-w-0 items-center justify-between gap-2 rounded-[8px] text-left"
            >
              <span className="min-w-0 truncate text-[10.5px] font-semibold tracking-[0.06em] text-muted uppercase">
                {fmtWeekday(day.iso)}
              </span>
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold tabular",
                  day.isToday ? "bg-ink text-white" : "text-ink/75",
                )}
              >
                {day.date.getDate()}
              </span>
            </button>

            {rows.length === 0 ? (
              <p className="px-0.5 pt-1 pb-2 text-[11.5px] text-muted">Nothing booked</p>
            ) : (
              <ul className="flex min-w-0 flex-col gap-2">
                {rows.map((event) => (
                  <li key={`${event.kind}-${event.id}`} className="min-w-0">
                    <WeekEventRow event={event} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function WeekEventRow({ event }: { event: CalendarEvent }) {
  const meta = statusOf(event);
  const dimmed = isDimmed(event);
  return (
    <Link
      to={event.href}
      className="block min-w-0 rounded-[9px] border-l-2 pl-2 transition-colors hover:bg-white/55"
      style={{ borderLeftColor: event.color }}
    >
      <p className={cn("flex min-w-0 items-center gap-1.5 text-[10.5px] text-ink/55 tabular", dimmed && "opacity-[0.6]")}>
        <span className="shrink-0">{timeLabel(event)}</span>
        <span className="text-ink/25" aria-hidden="true">
          ·
        </span>
        <span className="min-w-0 truncate">{event.kind === "trial" ? "Trial" : "Lesson"}</span>
      </p>
      <p
        className={cn(
          "truncate text-[12.5px] font-semibold",
          event.kind === "trial" ? "text-brand" : "text-ink",
          dimmed && "text-ink/60 line-through",
        )}
      >
        {event.title}
      </p>
      <p className="truncate text-[11px] text-muted">{event.detail}</p>
      <StatusPill tone={meta.tone} className="mt-1 h-[20px] px-1.5 text-[10.5px]">
        {meta.label}
      </StatusPill>
    </Link>
  );
}

function DayPanel({ iso, events }: { iso: string; events: CalendarEvent[] }) {
  return (
    <Card className="flex min-w-0 flex-col p-[18px]">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[10.5px] font-semibold tracking-[0.08em] text-muted uppercase">
            {fmtWeekday(iso, "long")}
          </p>
          <p className="mt-0.5 truncate text-[15px] font-semibold text-ink">{fmtDay(iso)}</p>
        </div>
        <span className="shrink-0 rounded-full bg-white/80 px-2 py-[3px] text-[11px] font-semibold text-ink/70 tabular">
          {events.length} {events.length === 1 ? "event" : "events"}
        </span>
      </div>

            {events.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="size-5" aria-hidden="true" />}
                title="Nothing on this day"
                description="Pick another day in the grid to see its lessons and trials."
                className="mt-3 px-4 py-6"
              />
            ) : (
        <ul className="mt-3 flex min-w-0 flex-col gap-2">
          {events.map((event) => {
            const meta = statusOf(event);
            const dimmed = isDimmed(event);
            return (
              <li key={`${event.kind}-${event.id}`} className="min-w-0 rounded-[10px] bg-white/55 p-2.5">
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="shrink-0 text-[12px] font-semibold text-ink/80 tabular">
                    {timeLabel(event)}
                  </span>
                  <StatusPill tone={meta.tone} className="h-[20px] px-1.5 text-[10.5px]">
                    {meta.label}
                  </StatusPill>
                </div>
                <Link
                  to={event.href}
                  className={cn(
                    "mt-1 block min-w-0 truncate text-[13px] font-semibold transition-colors hover:text-brand",
                    event.kind === "trial" ? "text-brand" : "text-ink",
                    dimmed && "text-ink/55 line-through",
                  )}
                >
                  {event.title}
                </Link>
                <p className="truncate text-[11.5px] text-muted">{event.detail}</p>
                <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[11px] text-ink/55">
                  <span className="shrink-0">{event.kind === "trial" ? "Trial" : "Lesson"}</span>
                  {event.durationMin > 0 && (
                    <>
                      <span className="text-ink/25" aria-hidden="true">
                        ·
                      </span>
                      <span className="shrink-0 tabular">{fmtDuration(event.durationMin)}</span>
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function StatTile({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <Card className="flex h-full flex-col gap-2 p-[18px]">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
        <p className="truncate text-[13px] text-ink/70">{label}</p>
      </div>
      <p className="text-[26px] leading-none font-bold tracking-[-0.01em] text-ink tabular">{value}</p>
      <p className="text-[11px] leading-tight text-muted">{hint}</p>
    </Card>
  );
}
