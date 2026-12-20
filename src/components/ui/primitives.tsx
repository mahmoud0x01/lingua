import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { PILL_TONE_CLASS, type PillTone } from "@/lib/labels";
import { clamp, initials } from "@/lib/format";
import { Modal } from "./Modal";

/* ------------------------------------------------------------------ */
/* Card, pills, badges                                                 */
/* ------------------------------------------------------------------ */

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card", className)} {...props} />;
}

export function StatusPill({
  tone,
  children,
  className,
}: {
  tone: PillTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-[20px] px-2 py-[5px] text-[12px] leading-[1.15] font-semibold tracking-[0.01em] whitespace-nowrap",
        PILL_TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CountBadge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[17px] bg-[#2b5ce61a] px-1 text-[10px] leading-none font-semibold tracking-[0.01em] text-[#2b5ce6]",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export type ButtonVariant = "primary" | "brand" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const BUTTON_BASE =
  "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-[0.005em] whitespace-nowrap transition-[transform,background-color,box-shadow,color,border-color] duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45";

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-white shadow-[0_10px_20px_-12px_rgba(6,6,6,0.7)] hover:bg-[#232323]",
  brand:
    "bg-brand text-white shadow-[0_10px_22px_-10px_rgba(230,95,43,0.8)] hover:bg-[#d8541f]",
  secondary: "bg-white text-ink shadow-pill hover:bg-[#fffdfb] hover:shadow-[0_6px_16px_-8px_rgba(6,6,6,0.18)]",
  outline: "border border-ink/15 bg-transparent text-ink hover:border-ink/25 hover:bg-white/55",
  ghost: "bg-transparent text-ink hover:bg-white/60",
  danger: "bg-[#ee201c1f] text-danger hover:bg-[#ee201c2e]",
};

const BUTTON_SIZE: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
  icon: "size-10 p-0",
};

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
): string {
  return cn(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

export function IconButton({
  label,
  className,
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-full bg-white/80 text-ink transition hover:bg-white hover:shadow-pill active:scale-95",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Icon tile + avatar                                                  */
/* ------------------------------------------------------------------ */

export function IconTile({
  color,
  children,
  className,
  size = "md",
}: {
  color: string;
  children: ReactNode;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center text-white",
        size === "md" ? "size-[46px] rounded-[26px]" : "size-9 rounded-[18px]",
        className,
      )}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

export function Avatar({
  name,
  color = "#d398e7",
  size = 38,
  className,
}: {
  name: string;
  color?: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full font-bold text-[#1b1220] select-none",
        className,
      )}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: Math.max(10, Math.round(size * 0.34)),
      }}
    >
      {initials(name)}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Dropdown (Figma white pill + popover menu)                          */
/* ------------------------------------------------------------------ */

export interface DropdownOption {
  value: string;
  label: string;
  hint?: string;
}

export function Dropdown({
  value,
  options,
  onChange,
  ariaLabel,
  className,
  menuWidth = 200,
  align = "right",
}: {
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  menuWidth?: number;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = options.find((o) => o.value === value) ?? options[0];
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );

  const place = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = Math.min(menuWidth, window.innerWidth - 16);
    let left = align === "right" ? rect.right - width : rect.left;
    left = clamp(left, 8, Math.max(8, window.innerWidth - width - 8));
    let top = rect.bottom + 6;
    const estHeight = Math.min(options.length * 40 + 12, 320);
    if (top + estHeight > window.innerHeight - 8) {
      top = Math.max(8, rect.top - estHeight - 6);
    }
    setCoords({ top, left });
  }, [align, menuWidth, options.length]);

  const openMenu = useCallback(() => {
    place();
    setOpen(true);
  }, [place]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScrollOrResize = () => setOpen(false);
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      optionRefs.current[selectedIndex]?.focus({ preventScroll: true });
    }, 20);
    return () => window.clearTimeout(id);
  }, [open, selectedIndex]);

  const moveFocus = (dir: 1 | -1 | "first" | "last") => {
    const n = options.length;
    if (n === 0) return;
    const current = optionRefs.current.findIndex((el) => el === document.activeElement);
    let next = current === -1 ? selectedIndex : current;
    if (dir === "first") next = 0;
    else if (dir === "last") next = n - 1;
    else next = (next + dir + n) % n;
    optionRefs.current[next]?.focus({ preventScroll: true });
  };

  const commit = (next: string) => {
    onChange(next);
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={cn(
          "pill-white h-[34px] shrink-0 gap-2.5 px-[14px] text-sm",
          open && "shadow-[0_4px_10px_rgba(6,6,6,0.07)]",
          className,
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) openMenu();
            else moveFocus(e.key === "ArrowDown" ? 1 : -1);
          } else if (e.key === "Escape" && open) {
            e.stopPropagation();
            setOpen(false);
          }
        }}
      >
        <span>{selected?.label}</span>
        <ChevronDown
          className={cn("size-3.5 shrink-0 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && coords && (
            <motion.div
              ref={menuRef}
              role="listbox"
              aria-label={ariaLabel}
              className="fixed z-[90] rounded-[16px] border border-ink/5 bg-white p-1.5 shadow-pop"
              style={{ top: coords.top, left: coords.left, width: Math.min(menuWidth, window.innerWidth - 16) }}
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  moveFocus(1);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  moveFocus(-1);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  moveFocus("first");
                } else if (e.key === "End") {
                  e.preventDefault();
                  moveFocus("last");
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen(false);
                  buttonRef.current?.focus({ preventScroll: true });
                } else if (e.key === "Tab") {
                  setOpen(false);
                }
              }}
            >
              {options.map((opt, i) => {
                const active = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    ref={(el) => {
                      optionRefs.current[i] = el;
                    }}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-[11px] px-3 py-2 text-left text-sm transition-colors outline-none",
                      active ? "bg-[#f1ebe6] font-semibold text-ink" : "text-ink/85 hover:bg-[#f6f1ed] focus:bg-[#f6f1ed]",
                    )}
                    onClick={() => commit(opt.value)}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{opt.label}</span>
                      {opt.hint && (
                        <span className="mt-0.5 block text-[11px] font-normal text-muted">{opt.hint}</span>
                      )}
                    </span>
                    {active && <Check className="size-3.5 shrink-0 text-brand" aria-hidden="true" />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Tabs (Figma underline tabs with blue count chips)                   */
/* ------------------------------------------------------------------ */

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export function Tabs({
  tabs,
  value,
  onChange,
  className,
  ariaLabel = "Sections",
}: {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  const layoutId = useId();
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("relative flex items-center gap-2 overflow-x-auto border-b border-ink/10 sm:gap-4", className)}
    >
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-2 rounded-t-lg px-2.5 pt-1.5 pb-3 text-sm transition-colors",
              active ? "font-semibold text-ink" : "text-ink/75 hover:text-ink",
            )}
            onClick={() => onChange(tab.id)}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && <CountBadge>{String(tab.count).padStart(2, "0")}</CountBadge>}
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#2b5ce6]"
                transition={{ type: "spring", stiffness: 480, damping: 36 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress ring (Figma 32px row rings)                                */
/* ------------------------------------------------------------------ */

export function ProgressRing({
  value,
  color = "#1a932e",
  size = 32,
  stroke = 3.2,
  className,
  label,
  play = true,
}: {
  value: number;
  color?: string;
  size?: number;
  stroke?: number;
  className?: string;
  label?: string;
  /** when false the ring holds empty, so it can fill after the intro finishes */
  play?: boolean;
}) {
  const reduce = useReducedMotion();
  const pct = clamp(value, 0, 100);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);
  const showTrack = pct < 100;
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${Math.round(pct)}% progress`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        {showTrack && (
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#06060614" strokeWidth={stroke} />
        )}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? offset : c }}
          animate={{ strokeDashoffset: reduce || play ? offset : c }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
        />
      </svg>
      {size >= 28 && (
        <span
          aria-hidden="true"
          className="absolute inset-0 grid place-items-center leading-none font-semibold text-ink tabular"
          style={{ fontSize: size >= 44 ? 11 : 9, letterSpacing: "-0.02em" }}
        >
          {Math.round(pct)}%
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Linear bar                                                          */
/* ------------------------------------------------------------------ */

export function LinearBar({
  value,
  color = "#e65f2b",
  className,
  height = 6,
  label,
}: {
  value: number;
  color?: string;
  className?: string;
  height?: number;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const pct = clamp(value, 0, 100);
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-ink/10", className)}
      style={{ height }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: reduce ? `${pct}%` : 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form helpers                                                        */
/* ------------------------------------------------------------------ */

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-xs font-semibold tracking-[0.01em] text-ink/75">
        {label}
        {required && <span className="text-brand"> *</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page intro (content-level header; the topbar owns the h1)           */
/* ------------------------------------------------------------------ */

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-[68ch]">
        <h2 className="card-title leading-tight">{title}</h2>
        {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-ink/15 bg-white/25 px-6 py-10 text-center",
        className,
      )}
    >
      <span className="grid size-12 place-items-center rounded-[18px] bg-white text-brand shadow-pill" aria-hidden="true">
        {icon}
      </span>
      <div className="max-w-[42ch]">
        <p className="text-[15px] font-semibold text-ink">{title}</p>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm dialog                                                      */
/* ------------------------------------------------------------------ */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "brand";
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "brand"}
            size="sm"
            data-autofocus
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="h-1" />
    </Modal>
  );
}

/* Re-export for layout helpers that need it inside an effect. */
export { useLayoutEffect };
