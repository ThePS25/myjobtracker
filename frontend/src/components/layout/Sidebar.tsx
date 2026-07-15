import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  BarChart3,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/stores/ui-store";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: Briefcase },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);

  function handleLogout() {
    clearSession();
    queryClient.clear();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <div className="md:hidden fixed top-3 left-3 z-40">
        <Button variant="outline" size="icon" className="bg-card/90" onClick={toggleSidebar}>
          {sidebarOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/35 backdrop-blur-[2px] md:hidden"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-40 flex h-screen w-[15.5rem] flex-col border-r border-border bg-card/95 backdrop-blur-xl transition-transform duration-300 md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="h-9 w-9 rounded-xl bg-foreground text-background flex items-center justify-center shadow-sm">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[15px] font-semibold tracking-tight leading-none">
              JobTrack
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              Career workspace
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 pt-2">
          <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.14em] text-muted-foreground/80 font-semibold">
            Menu
          </p>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => {
                if (window.innerWidth < 768) setSidebarOpen(false);
              }}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-all duration-200",
                  isActive
                    ? "nav-active font-semibold"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="m-3 rounded-xl border border-border bg-muted/40 p-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 shrink-0 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs font-semibold">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
              <p className="text-[11px] text-muted-foreground truncate">
                {user?.email}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="w-full mt-3 justify-start text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5" />
            Log out
          </Button>
        </div>
      </aside>
    </>
  );
}
