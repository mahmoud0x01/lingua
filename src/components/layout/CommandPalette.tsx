import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, PlusCircle, Sparkles, UserRound } from "lucide-react";
import ActionSearchBar, { type CommandItem } from "@/components/kokonutui/action-search-bar";
import { useStore } from "@/lib/store";
import { NAV_ITEMS } from "./nav";

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const { state } = useStore();
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = NAV_ITEMS.map((item) => ({
      id: `page-${item.to}`,
      label: item.label,
      group: "Go to",
      href: item.to,
      icon: <item.icon className="size-4" strokeWidth={1.8} aria-hidden="true" />,
    }));

    const actions: CommandItem[] = [
      {
        id: "new-student",
        label: "Add a student",
        group: "Create",
        href: "/students?new=1",
        keywords: ["enrol", "new", "pupil"],
        icon: <UserRound className="size-4" strokeWidth={1.8} aria-hidden="true" />,
      },
      {
        id: "new-session",
        label: "Schedule a session",
        group: "Create",
        href: "/sessions?new=1",
        keywords: ["lesson", "book", "calendar"],
        icon: <CalendarDays className="size-4" strokeWidth={1.8} aria-hidden="true" />,
      },
      {
        id: "log-payment",
        label: "Log a payment",
        group: "Create",
        href: "/payments?new=1",
        keywords: ["invoice", "cash", "earnings"],
        icon: <PlusCircle className="size-4" strokeWidth={1.8} aria-hidden="true" />,
      },
      {
        id: "new-trial",
        label: "Add a trial lesson",
        group: "Create",
        href: "/trials?new=1",
        keywords: ["lead", "intro", "prospect"],
        icon: <Sparkles className="size-4" strokeWidth={1.8} aria-hidden="true" />,
      },
      {
        id: "generate-plan",
        label: "Generate a study plan",
        group: "Create",
        href: "/plans?new=1",
        keywords: ["cefr", "entrance test", "pathway", "curriculum"],
        icon: <Sparkles className="size-4" strokeWidth={1.8} aria-hidden="true" />,
      },
    ];

    const students: CommandItem[] = state.students.map((s) => ({
      id: `student-${s.id}`,
      label: s.name,
      group: "Students",
      href: `/students/${s.id}`,
      keywords: [s.programme, s.currentLevel, s.email],
      icon: (
        <span
          aria-hidden="true"
          className="inline-block size-2.5 rounded-full"
          style={{ backgroundColor: s.color }}
        />
      ),
    }));

    return [...pages, ...actions, ...students];
  }, [state.students]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => {
      const input = panelRef.current?.querySelector("input");
      input?.focus();
    }, 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const onSelect = (item: CommandItem) => {
    if (item.href) {
      navigate(item.href);
      onClose();
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-start justify-center px-4 pt-[10vh] sm:pt-[14vh]">
          <motion.button
            type="button"
            aria-label="Close command menu"
            className="absolute inset-0 cursor-default bg-[#1c130f]/45 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="relative w-full max-w-[620px] [&_.dark\\:bg-zinc-950]:bg-white [&_input]:h-12 [&_input]:text-[15px] [&>div]:max-w-none"
          >
            <ActionSearchBar
              items={items}
              defaultRecent={[]}
              defaultOpen
              shortcut={false}
              placeholder="Search students, pages or actions…"
              onSelect={onSelect}
              className="w-full max-w-none"
            />
            <p className="pointer-events-none mt-3 text-center text-[11px] font-medium tracking-[0.08em] text-[#fffaf6]/75 uppercase">
              Type to search · ↑ ↓ to move · Esc to close
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
