"use client";

/**
 * Transactions Page
 *
 * Features:
 * - Sales transaction history
 * - Search and filtering by status, date, payment method
 * - Transaction details dialog
 * - Export functionality (UI only)
 * - Refund/Void actions (UI only)
 */

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Download,
  Undo2,
  XCircle,
  Receipt,
  CreditCard,
  Wallet,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ShoppingCart,
  DollarSign,
  ArrowUpRight,
  Calendar,
} from "lucide-react";
import { formatIDR, cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { SALES, CUSTOMERS } from "@/data/dummy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

type SaleStatus = "COMPLETED" | "VOIDED" | "REFUNDED" | "PARTIAL_REFUNDED" | "ON_HOLD" | "DRAFT";

export default function TransactionsPage() {
  const { hasPermission } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [dateRange, setDateRange] = useState<string>("all");
  const [selectedSale, setSelectedSale] = useState<typeof SALES[0] | null>(null);
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);

  // Customer map
  const customerMap = useMemo(() => {
    return Object.fromEntries(CUSTOMERS.map((c) => [c.id, c.name]));
  }, []);

  // Filter sales
  const filteredSales = useMemo(() => {
    return SALES.filter((sale) => {
      const matchesSearch =
        sale.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sale.customerId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customerMap[sale.customerId || ""]?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || sale.status === statusFilter;

      const paymentMethod = sale.payments[0]?.method?.toLowerCase() || "unknown";
      const matchesPayment =
        paymentFilter === "all" || paymentMethod === paymentFilter;

      const saleDate = new Date(sale.createdAt);
      const now = new Date();
      const matchesDate =
        dateRange === "all" ||
        (dateRange === "today" && saleDate.toDateString() === now.toDateString()) ||
        (dateRange === "week" && now.getTime() - saleDate.getTime() < 7 * 24 * 60 * 60 * 1000) ||
        (dateRange === "month" && now.getTime() - saleDate.getTime() < 30 * 24 * 60 * 60 * 1000);

      return matchesSearch && matchesStatus && matchesPayment && matchesDate;
    });
  }, [searchQuery, statusFilter, paymentFilter, dateRange, customerMap]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalRevenue = SALES.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const completedSales = SALES.filter((s) => s.status === "COMPLETED");
    const completedRevenue = completedSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const refundedSales = SALES.filter((s) => s.status === "REFUNDED" || s.status === "PARTIAL_REFUNDED");
    const refundedAmount = refundedSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const avgTransaction = completedSales.length > 0 ? completedRevenue / completedSales.length : 0;

    return {
      totalRevenue,
      completedRevenue,
      refundedAmount,
      totalTransactions: SALES.length,
      completedTransactions: completedSales.length,
      avgTransaction,
    };
  }, []);

  // Get payment method icon
  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "CASH":
        return <Wallet className="h-4 w-4" />;
      case "CREDIT_CARD":
      case "DEBIT_CARD":
        return <CreditCard className="h-4 w-4" />;
      case "BANK_TRANSFER":
        return <Building2 className="h-4 w-4" />;
      default:
        return <Receipt className="h-4 w-4" />;
    }
  };

  // Get status badge variant
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "default";
      case "VOIDED":
      case "REFUNDED":
        return "destructive";
      case "PARTIAL_REFUNDED":
      case "ON_HOLD":
        return "secondary";
      case "DRAFT":
        return "outline";
      default:
        return "secondary";
    }
  };

  // Handle view transaction details
  const handleViewTransaction = (sale: typeof SALES[0]) => {
    setSelectedSale(sale);
    setShowTransactionDialog(true);
  };

  // Handle refund (mock)
  const handleRefund = (sale: typeof SALES[0]) => {
    toast.error("Refund functionality is disabled in demo mode");
  };

  // Handle void (mock)
  const handleVoid = (sale: typeof SALES[0]) => {
    toast.error("Void functionality is disabled in demo mode");
  };

  // Handle export (mock)
  const handleExport = () => {
    toast.success("Exporting transactions... (demo)");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
          <p className="text-muted-foreground mt-1">
            View and manage all sales transactions
          </p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.totalRevenue)}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              <ArrowUpRight className="h-3 w-3 text-emerald-500 mr-1" />
              <span className="text-emerald-500 font-medium">All time</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Completed Sales
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.completedRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.completedTransactions} transactions
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Refunded
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <Undo2 className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatIDR(metrics.refundedAmount)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total refunded amount
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Avg Transaction
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.avgTransaction)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Per transaction
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by invoice number or customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="COMPLETED">Completed</SelectItem>
                  <SelectItem value="VOIDED">Voided</SelectItem>
                  <SelectItem value="REFUNDED">Refunded</SelectItem>
                  <SelectItem value="PARTIAL_REFUNDED">Partial Refund</SelectItem>
                  <SelectItem value="ON_HOLD">On Hold</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                </SelectContent>
              </Select>

              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-[160px]">
                  <CreditCard className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Payment Method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="credit_card">Credit Card</SelectItem>
                  <SelectItem value="debit_card">Debit Card</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="e_wallet">E-Wallet</SelectItem>
                </SelectContent>
              </Select>

              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[140px]">
                  <Calendar className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Transactions ({filteredSales.length})</CardTitle>
          <CardDescription>
            Browse and manage all sales transactions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSales.map((sale) => {
                const payment = sale.payments[0];
                const customerName = sale.customerId ? customerMap[sale.customerId] : null;
                return (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{sale.invoiceNumber}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {sale.id}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <div>
                          <p className="text-sm">
                            {new Date(sale.createdAt).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(sale.createdAt).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {customerName ? (
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                          <span>{customerName}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Walk-in Customer</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {payment ? (
                        <div className="flex items-center gap-2">
                          {getPaymentMethodIcon(payment.method)}
                          <div>
                            <p className="text-sm font-medium">
                              {payment.method.replace("_", " ")}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {payment.status}
                            </Badge>
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">No payment</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{sale.items.length} items</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getStatusVariant(sale.status)}
                        className="font-normal"
                      >
                        {sale.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div>
                        <p className="font-bold">{formatIDR(sale.totalAmount)}</p>
                        {sale.discountAmount > 0 && (
                          <p className="text-xs text-muted-foreground line-through">
                            {formatIDR(sale.subtotal + sale.taxAmount)}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleViewTransaction(sale)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/transactions/${sale.id}/receipt`} target="_blank">
                              <Receipt className="h-4 w-4 mr-2" />
                              Print Receipt
                            </Link>
                          </DropdownMenuItem>
                          {hasPermission("sales:refund") && sale.status === "COMPLETED" && (
                            <DropdownMenuItem
                              onClick={() => handleRefund(sale)}
                              className="text-amber-500"
                            >
                              <Undo2 className="h-4 w-4 mr-2" />
                              Refund
                            </DropdownMenuItem>
                          )}
                          {hasPermission("sales:void") && sale.status === "COMPLETED" && (
                            <DropdownMenuItem
                              onClick={() => handleVoid(sale)}
                              className="text-destructive"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Void
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Transaction Details Dialog */}
      <Dialog open={showTransactionDialog} onOpenChange={setShowTransactionDialog}>
        <DialogContent className="max-w-3xl">
          {selectedSale && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <Receipt className="h-6 w-6" />
                  Transaction Details
                </DialogTitle>
                <DialogDescription>
                  {selectedSale.invoiceNumber} •{" "}
                  {new Date(selectedSale.createdAt).toLocaleString("id-ID")}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-6 py-4">
                  {/* Status Banner */}
                  <div
                    className={cn(
                      "p-4 rounded-lg flex items-center gap-3",
                      selectedSale.status === "COMPLETED" &&
                        "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                      selectedSale.status === "VOIDED" &&
                        "bg-destructive/10 text-destructive",
                      selectedSale.status === "REFUNDED" &&
                        "bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    )}
                  >
                    {selectedSale.status === "COMPLETED" && (
                      <CheckCircle2 className="h-5 w-5" />
                    )}
                    {selectedSale.status === "VOIDED" && (
                      <XCircle className="h-5 w-5" />
                    )}
                    {selectedSale.status === "REFUNDED" && (
                      <Undo2 className="h-5 w-5" />
                    )}
                    <span className="font-bold">
                      {selectedSale.status.replace("_", " ")}
                    </span>
                  </div>

                  {/* Customer Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Customer</h4>
                      <div className="p-3 bg-muted rounded-lg">
                        {selectedSale.customerId ? (
                          <div>
                            <p className="font-medium">{customerMap[selectedSale.customerId] || "Unknown"}</p>
                            <p className="text-xs text-muted-foreground">
                              Registered Customer
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="font-medium">Walk-in Customer</p>
                            <p className="text-xs text-muted-foreground">
                              No customer assigned
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium mb-2">Payment</h4>
                      <div className="p-3 bg-muted rounded-lg">
                        {selectedSale.payments[0] ? (
                          <div>
                            <div className="flex items-center gap-2">
                              {getPaymentMethodIcon(selectedSale.payments[0].method)}
                              <span className="font-medium">
                                {selectedSale.payments[0].method.replace("_", " ")}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Status: {selectedSale.payments[0].status}
                            </p>
                          </div>
                        ) : (
                          <p className="text-muted-foreground">No payment recorded</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div>
                    <h4 className="text-sm font-medium mb-3">Items</h4>
                    <div className="space-y-2">
                      {selectedSale.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3 bg-muted rounded-lg"
                        >
                          <div className="flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.sku} • Qty: {item.quantity}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">
                              {formatIDR(item.unitPrice)} × {item.quantity}
                            </p>
                            <p className="font-bold">{formatIDR(item.total)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="p-4 bg-muted rounded-lg space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>{formatIDR(selectedSale.subtotal)}</span>
                    </div>
                    {selectedSale.discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span>-{formatIDR(selectedSale.discountAmount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatIDR(selectedSale.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-2 border-t">
                      <span>Total</span>
                      <span>{formatIDR(selectedSale.totalAmount)}</span>
                    </div>
                  </div>

                  {/* Notes */}
                  {selectedSale.notes && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Notes</h4>
                      <p className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                        {selectedSale.notes}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowTransactionDialog(false)}>
                  Close
                </Button>
                <Button asChild>
                  <Link href={`/transactions/${selectedSale.id}/receipt`} target="_blank">
                    <Receipt className="h-4 w-4 mr-2" />
                    Print Receipt
                  </Link>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
