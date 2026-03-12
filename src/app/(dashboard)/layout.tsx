"use client";

/**
 * Dashboard Layout
 * 
 * Provides the main navigation structure for the POS system.
 * Uses route group (dashboard) to apply this layout to all dashboard pages.
 */

import { useState, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  User,
  Store,
  ClipboardList,
  Warehouse,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_LABELS } from "@/lib/rbac";

interface NavItem {
  title: string;
  href: string;
  icon: ReactNode;
  permission?: string;
  badge?: string;
}

const MAIN_NAV: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    title: "POS",
    href: "/pos",
    icon: <ShoppingCart className="h-4 w-4" />,
    permission: "sales:create",
  },
  {
    title: "Products",
    href: "/products",
    icon: <Package className="h-4 w-4" />,
    permission: "products:read",
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: <Warehouse className="h-4 w-4" />,
    permission: "inventory:read",
  },
  {
    title: "Customers",
    href: "/customers",
    icon: <Users className="h-4 w-4" />,
    permission: "customers:read",
  },
  {
    title: "Transactions",
    href: "/transactions",
    icon: <ClipboardList className="h-4 w-4" />,
    permission: "sales:read",
  },
  {
    title: "Reports",
    href: "/reports",
    icon: <BarChart3 className="h-4 w-4" />,
    permission: "reports:sales",
  },
];

const ADMIN_NAV: NavItem[] = [
  {
    title: "Admin",
    href: "/admin",
    icon: <Settings className="h-4 w-4" />,
    permission: "admin:access",
  },
  {
    title: "Users",
    href: "/admin/users",
    icon: <Users className="h-4 w-4" />,
    permission: "users:read",
  },
  {
    title: "Settings",
    href: "/admin/settings",
    icon: <Settings className="h-4 w-4" />,
    permission: "settings:store",
  },
];

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, hasPermission } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Ensure component is mounted to avoid hydration mismatches
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    // Clear cookies
    document.cookie = "pos_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    // Redirect to login
    router.push("/login");
    router.refresh();
  };

  // Render null during SSR to avoid hydration mismatch
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex">
          <aside className="fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r">
            <div className="h-16 flex items-center justify-between px-4 border-b">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <Store className="h-4 w-4 text-primary-foreground" />
                </div>
                <span className="font-bold text-lg">ERP POS</span>
              </div>
            </div>
            <div className="flex-1 px-3 py-4 overflow-auto">
              <nav className="space-y-1">
                {/* Render all nav items without filtering during SSR */}
                {[...MAIN_NAV, ...ADMIN_NAV].map((item) => (
                  <div
                    key={item.href}
                    className="flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground"
                  >
                    {item.icon}
                    <span>{item.title}</span>
                  </div>
                ))}
              </nav>
            </div>
          </aside>
          <main className="flex-1 lg:pl-64">
            <div className="p-4 md:p-6">{children}</div>
          </main>
        </div>
      </div>
    );
  }

  const filteredMainNav = MAIN_NAV.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const filteredAdminNav = ADMIN_NAV.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r transition-transform duration-300 ease-in-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center justify-between px-4 border-b">
            <Link href="/dashboard" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <Store className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg">ERP POS</span>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <div className="flex-1 px-3 py-4 overflow-auto">
            <nav className="space-y-1">
              {filteredMainNav.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={cn(
                      "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {item.icon}
                    <span>{item.title}</span>
                    {item.badge && (
                      <Badge variant="secondary" className="ml-auto text-xs">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </nav>

            {filteredAdminNav.length > 0 && (
              <>
                <div className="mt-6 mb-2 px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Administration
                </div>
                <nav className="space-y-1">
                  {filteredAdminNav.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={cn(
                          "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {item.icon}
                        <span>{item.title}</span>
                      </Link>
                    );
                  })}
                </nav>
              </>
            )}
          </div>

          {/* User info */}
          <div className="p-4 border-t">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {ROLE_LABELS[user?.role as keyof typeof ROLE_LABELS] || user?.role}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="h-full px-4 flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex-1" />
            <div className="flex items-center space-x-2">
              <ThemeToggle />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
