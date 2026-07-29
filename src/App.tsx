// src/App.tsx - Add AdminDashboard to routes
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, type ReactNode, Suspense } from "react";

import { AppShell } from "./components/app-shell";
import { RoleProvider } from "./lib/rbac";
import { StoresProvider } from "./lib/stores";
import { WorkspaceTabsProvider } from "./lib/workspace-tabs";
import { WorkspaceTabBar } from "./components/workspace-tab-bar";
import { ConnectionBanner } from "./components/connection-banner";
import { ToastNotifications } from "./components/toast-notifications";
import { ModeProvider } from "./lib/mode";
import DBProvider from "@/lib/db";
import { AuthProvider } from "@/lib/auth";
import { DashboardProvider } from "@/lib/dashboard";
import { ClientsProvider } from "@/lib/clients";
import { TaskProvider } from "@/hooks/useTasks";
import { CalendarProvider } from "@/hooks/useCalendar";

const AUTH_ROUTES = ["/login", "/forgot-password", "/reset-password"];
const PRINT_PREFIX = "/print";

export default function App() {
  return (
    <AuthProvider>
      <RoleProvider>
        <ModeProvider>
          <StoresProvider>
            <WorkspaceTabsProvider>
              <DBProvider>
                <DashboardProvider>
                  <ClientsProvider>
                    <TaskProvider>
                      <CalendarProvider>
                        <AppContent />
                      </CalendarProvider>
                    </TaskProvider>
                  </ClientsProvider>
                </DashboardProvider>
              </DBProvider>
            </WorkspaceTabsProvider>
          </StoresProvider>
        </ModeProvider>
      </RoleProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;
  const isAuthRoute = AUTH_ROUTES.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const isPrintRoute = pathname === PRINT_PREFIX || pathname.startsWith(PRINT_PREFIX + "/");

  // Global keyboard shortcuts
  useEffect(() => {
    let gPending = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || (el as any).isContentEditable;
    };
    const h = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        return;
      }
      if (gPending) {
        gPending = false;
        if (gTimer) clearTimeout(gTimer);
        const map: Record<string, string> = {
          d: "/",
          c: "/cases",
          t: "/tasks",
          r: "/reports",
          l: "/clients",
          e: "/employees",
          n: "/notifications",
          h: "/help",
        };
        const dest = map[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          navigate(dest);
        }
        return;
      }
      if (e.key === "g" || e.key === "G") {
        gPending = true;
        gTimer = setTimeout(() => {
          gPending = false;
        }, 900);
        return;
      }
      if (e.shiftKey && e.key === "N") {
        e.preventDefault();
        navigate("/cases");
        return;
      }
      if (e.key === "n") {
        e.preventDefault();
        navigate("/tasks");
        return;
      }
      if (e.key === "c") {
        e.preventDefault();
        navigate("/clients");
        return;
      }
      if (e.key === "t") {
        e.preventDefault();
        navigate("/tickets");
        return;
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [navigate]);

  // For auth routes, just render the outlet without the app shell
  if (isAuthRoute || isPrintRoute) {
    return <Outlet />;
  }

  // For regular routes, render with the full app shell
  return (
    <AppShell>
      <ConnectionBanner />
      <div className="flex h-full min-h-0 flex-col">
        <WorkspaceTabBar />
        <div className="flex min-h-0 flex-1">
          <div className="min-w-0 flex-1 overflow-auto">
            <Suspense
              fallback={<div className="flex h-full items-center justify-center">Loading...</div>}
            >
              <Outlet />
            </Suspense>
          </div>
        </div>
      </div>
      <ToastNotifications />
    </AppShell>
  );
}