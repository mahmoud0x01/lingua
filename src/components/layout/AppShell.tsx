import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Sidebar, MobileSidebar, useSidebarCollapsed } from "./Sidebar";
import { Topbar } from "./Topbar";
import { CommandPalette } from "./CommandPalette";
import { titleForPath } from "./nav";

export function AppShell() {
  const { pathname } = useLocation();
  const { collapsed, toggle } = useSidebarCollapsed();
  const [mobileNav, setMobileNav] = useState(false);
  const [palette, setPalette] = useState(false);
  const title = titleForPath(pathname);

  useEffect(() => {
    document.title = `${title} · Lingua`;
  }, [title]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-dvh bg-canvas">
      <Sidebar collapsed={collapsed} onToggle={toggle} onQuickActions={() => setPalette(true)} />
      <MobileSidebar
        open={mobileNav}
        onClose={() => setMobileNav(false)}
        onQuickActions={() => setPalette(true)}
      />
      <div
        className={cn(
          "min-h-dvh transition-[padding] duration-300",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[260px]",
        )}
      >
        <div className="mx-auto flex min-h-dvh w-full max-w-[1180px] flex-col px-4 pb-10 sm:px-6 lg:px-[30px]">
          <Topbar
            title={title}
            onOpenMenu={() => setMobileNav(true)}
            onOpenPalette={() => setPalette(true)}
          />
          <main id="main" className="flex-1 pt-5">
            <Outlet />
          </main>
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
            <p>
              Lingua · local-first tutor desk · everything you enter saves in this browser only.
            </p>
            <p className="tabular">⌘K for anything</p>
          </footer>
        </div>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
