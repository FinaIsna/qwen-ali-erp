"use client";

/**
 * Dashboard Home Page
 *
 * Elegant dashboard with key metrics and recent transactions.
 */

import { useMemo } from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Package,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Clock,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SALES, PRODUCTS, STOCK_ITEMS } from "@/data/dummy";

const QUICK_ACTIONS = [
  {
    title: "New Sale",
    href: "/pos",
    icon: <ShoppingCart className="h-5 w-5" />,
    description: "Process a new transaction",
    permission: "sales:create",
    color: "from-blue-500 to-blue-600",
  },
  {
    title: "Add Product",
    href: "/products/new",
    icon: <Package className="h-5 w-5" />,
    description: "Create a new product",
    permission: "products:create",
    color: "from-emerald-500 to-emerald-600",
  },
  {
    title: "View Customers",
    href: "/customers",
    icon: <Users className="h-5 w-5" />,
    description: "Manage customer database",
    permission: "customers:read",
    color: "from-violet-500 to-violet-600",
  },
  {
    title: "Stock Adjustment",
    href: "/inventory/adjustments",
    icon: <AlertTriangle className="h-5 w-5" />,
    description: "Adjust inventory levels",
    permission: "inventory:adjust",
    color: "from-amber-500 to-amber-600",
  },
];

export default function DashboardPage() {
  const { user, hasPermission } = useAuth();

  // Calculate metrics - all static to avoid hydration issues
  const metrics = useMemo(() => {
    const totalRevenue = SALES.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const lowStockItems = STOCK_ITEMS.filter(
      (item) => item.availableQuantity <= item.reorderPoint
    );

    // Calculate today's sales using a deterministic approach
    // Use the date from the most recent sale as "today" for SSR consistency
    const mostRecentSaleDate = SALES.length > 0 
      ? new Date(SALES[0].createdAt).toDateString()
      : new Date().toDateString();
    
    const todaySales = SALES.filter(
      (s) => new Date(s.createdAt).toDateString() === mostRecentSaleDate
    );
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.totalAmount, 0);

    return {
      totalRevenue,
      todayRevenue,
      totalTransactions: SALES.length,
      todayTransactions: todaySales.length,
      totalProducts: PRODUCTS.length,
      lowStockCount: lowStockItems.length,
    };
  }, []);

  const filteredActions = QUICK_ACTIONS.filter(
    (action) => !action.permission || hasPermission(action.permission)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {user?.name}! Here&apos;s an overview of your business.
          </p>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Today&apos;s Revenue
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.todayRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowUpRight className="h-3 w-3 text-emerald-500 mr-1" />
              <span className="text-emerald-500 font-medium">+12.5%</span>
              <span className="ml-1">from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowUpRight className="h-3 w-3 text-emerald-500 mr-1" />
              <span className="text-emerald-500 font-medium">+8.2%</span>
              <span className="ml-1">this month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Transactions
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalTransactions}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <span>{metrics.todayTransactions} today</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Low Stock Items
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.lowStockCount}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowDownRight className="h-3 w-3 text-amber-500 mr-1" />
              <span className="text-amber-500 font-medium">Needs attention</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      {filteredActions.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks you can perform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {filteredActions.map((action) => (
                <Link key={action.href} href={action.href}>
                  <Card className="hover:shadow-md transition-all cursor-pointer group hover:border-primary/50">
                    <CardHeader className="pb-3">
                      <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 shadow-md group-hover:shadow-lg transition-shadow`}>
                        <div className="text-white">
                          {action.icon}
                        </div>
                      </div>
                      <CardTitle className="text-base">{action.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {action.description}
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>
                Latest sales from all registers
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/transactions">
                View All
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {SALES.slice(0, 5).map((sale) => {
                // Format date in a consistent way to avoid hydration issues
                const saleDate = new Date(sale.createdAt);
                const formattedDate = saleDate.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });
                const formattedTime = saleDate.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                });

                return (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">
                      {sale.invoiceNumber}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="mr-2 h-3 w-3" />
                        <div>
                          <div>{formattedDate}</div>
                          <div className="text-xs">{formattedTime}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {sale.customerId ? (
                        <Badge variant="secondary" className="font-normal">Customer</Badge>
                      ) : (
                        <span className="text-muted-foreground">Walk-in</span>
                      )}
                    </TableCell>
                    <TableCell>{sale.items.length} items</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          sale.status === "COMPLETED"
                            ? "default"
                            : sale.status === "VOIDED"
                            ? "destructive"
                            : "secondary"
                        }
                        className="font-normal"
                      >
                        {sale.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatIDR(sale.totalAmount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
