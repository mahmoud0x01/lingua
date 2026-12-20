import {
  CalendarDays,
  CalendarRange,
  ChartNoAxesColumn,
  GraduationCap,
  LayoutGrid,
  LibraryBig,
  ListChecks,
  Route,
  Settings,
  Sparkles,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Dashboard", shortLabel: "Dashboard", icon: LayoutGrid },
  { to: "/students", label: "Students", shortLabel: "Students", icon: GraduationCap },
  { to: "/sessions", label: "Sessions", shortLabel: "Sessions", icon: CalendarDays },
  { to: "/calendar", label: "Calendar", shortLabel: "Calendar", icon: CalendarRange },
  { to: "/payments", label: "Payments", shortLabel: "Payments", icon: Wallet },
  { to: "/trials", label: "Trials", shortLabel: "Trials", icon: Sparkles },
  { to: "/materials", label: "Materials", shortLabel: "Materials", icon: LibraryBig },
  { to: "/plans", label: "Study plans", shortLabel: "Plans", icon: Route },
  { to: "/exam-results", label: "Entrance tests", shortLabel: "Tests", icon: ListChecks },
  { to: "/analytics", label: "Analytics", shortLabel: "Analytics", icon: ChartNoAxesColumn },
  { to: "/settings", label: "Settings", shortLabel: "Settings", icon: Settings },
];

/** Topbar title for a pathname. */
export function titleForPath(pathname: string): string {
  if (pathname === "/") return "Dashboard";
  if (pathname.startsWith("/students/")) return "Student profile";
  // The trial playbook is reached from Trials, but it is a distinct surface
  // with its own job; without this it silently falls through to "Dashboard".
  // The legacy `/teach/` prefix is kept because a redirect can paint one frame
  // before the navigation lands.
  if (pathname.startsWith("/trial/")) return "Trial playbook";
  if (pathname.startsWith("/teach/")) return "Trial playbook";
  const match = NAV_ITEMS.find((item) => item.to !== "/" && pathname.startsWith(item.to));
  return match?.label ?? "Dashboard";
}
