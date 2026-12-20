import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronLeft, HelpCircle, Plus, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import markUrl from "@/assets/lingua-mark.svg?url";
import { NAV_ITEMS } from "./nav";

const COLLAPSE_KEY = "lingua.sidebar.collapsed";

function BrandMark({ className }: { className?: string }) {
  return (
    <img
      src={markUrl}
      alt=""
      aria-hidden="true"
      className={cn("h-[30px] w-[36px] shrink-0 object-contain", className)}
    />
  );
}

function NavRow({
  to,
  label,
  icon: Icon,
  collapsed,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: (typeof NAV_ITEMS)[number]["icon"];
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          "group relative flex h-12 items-center rounded-[24px] text-[14px] tracking-[0.01em] transition-[background-color,color,width,transform] duration-200",
          collapsed ? "w-12 justify-center gap-0 px-0" : "gap-3",
          isActive
            ? cn("bg-white font-semibold text-brand shadow-pill", collapsed ? "hover:bg-white" : "w-[184px] px-4")
            : cn(
                "text-[#f1f1f1] hover:bg-white/[0.07] hover:text-white",
                collapsed ? "w-12 justify-center" : "w-[164px] px-4",
              ),
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              "size-[18px] shrink-0 transition-colors",
              isActive ? "text-brand" : "text-[#f1f1f1] group-hover:text-white",
            )}
            strokeWidth={1.75}
            aria-hidden="true"
          />
          {!collapsed && <span className="truncate">{label}</span>}
        </>
      )}
    </NavLink>
  );
}

/** Alias kept so NavLink's render prop stays readable. */

function SidebarBody({
  collapsed,
  onNavigate,
  onCollapse,
  onQuickActions,
  showCollapse = true,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  onCollapse?: () => void;
  onQuickActions: () => void;
  showCollapse?: boolean;
}) {
  return (
    <div className="relative flex h-full w-full flex-col bg-[#060606] pt-8">
      {/* brand */}
      <div className={cn("flex h-[30px] items-center gap-2.5", collapsed ? "justify-center px-0" : "px-[30px]")}>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-brand/70"
          aria-label="Lingua — dashboard home"
        >
          <BrandMark />
          {!collapsed && (
            <span className="text-[22px] leading-none font-bold tracking-[-0.01em] text-white">
              Lingua
            </span>
          )}
        </Link>
      </div>

      {/* create */}
      <div className={cn("mt-[78px]", collapsed ? "flex justify-center" : "px-[30px]")}>
        <Link
          to="/students?new=1"
          onClick={onNavigate}
          className={cn(
            "group flex h-12 items-center gap-2.5 rounded-[24px] bg-white text-ink shadow-pill transition hover:bg-[#fffdfb] active:scale-[0.985]",
            collapsed ? "w-12 justify-center" : "w-[184px] pl-2",
          )}
          title="Create new student"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white">
            <Plus className="size-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="text-[12px] leading-[1.15] font-semibold tracking-[0.005em] text-[#171717]">
              Create new
              <br />
              student
            </span>
          )}
        </Link>
      </div>

      {/* nav */}
      <nav
        aria-label="Primary"
        className={cn("mt-[60px] flex flex-col gap-2.5", collapsed ? "items-center" : "px-[30px]")}
      >
        {NAV_ITEMS.map((item) => (
          <NavRow
            key={item.to}
            to={item.to}
            label={item.label}
            icon={item.icon}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="mt-auto pb-8">
        <div className={cn("flex", collapsed ? "justify-center" : "px-[30px]")}>
          <button
            type="button"
            onClick={onQuickActions}
            aria-label="Quick actions (Command K)"
            title="Quick actions (⌘K)"
            className="grid size-12 place-items-center rounded-full bg-brand text-white shadow-[0_8px_18px_-8px_rgba(230,95,43,0.9)] transition hover:bg-[#d8541f] active:scale-95"
          >
            <HelpCircle className="size-[22px]" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {showCollapse && onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          className={cn(
            "absolute top-[30px] z-20 grid size-[30px] place-items-center rounded-full bg-white text-ink shadow-[2px_2px_4px_rgba(0,0,0,0.102)] transition hover:bg-[#fdf9f6] active:scale-95",
            collapsed ? "-right-[15px]" : "-right-[15px]",
          )}
        >
          <ChevronLeft
            className={cn("size-3.5 transition-transform duration-300", collapsed && "rotate-180")}
            strokeWidth={2.4}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}

export function Sidebar({
  collapsed,
  onToggle,
  onQuickActions,
}: {
  collapsed: boolean;
  onToggle: () => void;
  onQuickActions: () => void;
}) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden border-r border-white/[0.06] transition-[width] duration-300 lg:block",
        collapsed ? "w-[84px]" : "w-[260px]",
      )}
      aria-label="Sidebar"
    >
      <SidebarBody
        collapsed={collapsed}
        onCollapse={onToggle}
        onQuickActions={onQuickActions}
      />
    </aside>
  );
}

export function MobileSidebar({
  open,
  onClose,
  onQuickActions,
}: {
  open: boolean;
  onClose: () => void;
  onQuickActions: () => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-[#160d09]/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="absolute inset-y-0 left-0 w-[272px] overflow-y-auto no-scrollbar"
            initial={reduce ? { opacity: 0 } : { x: "-100%" }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "-100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 40 }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="absolute top-[30px] right-3 z-10 grid size-8 place-items-center rounded-full bg-white text-ink shadow-pill"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
            <SidebarBody
              collapsed={false}
              onNavigate={onClose}
              onQuickActions={() => {
                onClose();
                onQuickActions();
              }}
              showCollapse={false}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed]);

  return { collapsed, setCollapsed, toggle: () => setCollapsed((v) => !v) };
}
