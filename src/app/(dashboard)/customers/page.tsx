"use client";

/**
 * Customers Management Page
 *
 * Features:
 * - Customer list with search and filtering
 * - Customer details dialog
 * - Purchase history overview
 * - Loyalty points display
 * - Add/Edit customer functionality (UI only)
 */

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreHorizontal,
  Users,
  Mail,
  Phone,
  MapPin,
  Star,
  CreditCard,
  ShoppingCart,
  Edit,
  Trash2,
  Eye,
  Filter,
  TrendingUp,
} from "lucide-react";
import { formatIDR, cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { CUSTOMERS, SALES } from "@/data/dummy";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function CustomersPage() {
  const { hasPermission } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [customerFilter, setCustomerFilter] = useState<string>("all");
  const [selectedCustomer, setSelectedCustomer] = useState<typeof CUSTOMERS[0] | null>(null);
  const [showCustomerDialog, setShowCustomerDialog] = useState(false);

  // Filter customers
  const filteredCustomers = useMemo(() => {
    return CUSTOMERS.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.phone?.includes(searchQuery);

      const matchesFilter =
        customerFilter === "all" ||
        (customerFilter === "active" && customer.isActive) ||
        (customerFilter === "inactive" && !customer.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, customerFilter]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalCustomers = CUSTOMERS.length;
    const activeCustomers = CUSTOMERS.filter((c) => c.isActive).length;
    const totalLoyaltyPoints = CUSTOMERS.reduce((sum, c) => sum + c.loyaltyPoints, 0);
    const totalStoreCredit = CUSTOMERS.reduce((sum, c) => sum + c.storeCredit, 0);
    const totalRevenue = CUSTOMERS.reduce((sum, c) => sum + c.totalPurchases, 0);

    return { totalCustomers, activeCustomers, totalLoyaltyPoints, totalStoreCredit, totalRevenue };
  }, []);

  // Get customer purchase count
  const getPurchaseCount = (customerId: string) => {
    return SALES.filter((s) => s.customerId === customerId).length;
  };

  // Handle view customer details
  const handleViewCustomer = (customer: typeof CUSTOMERS[0]) => {
    setSelectedCustomer(customer);
    setShowCustomerDialog(true);
  };

  // Handle delete customer (mock)
  const handleDeleteCustomer = (customer: typeof CUSTOMERS[0]) => {
    toast.error("Delete functionality is disabled in demo mode");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
          <p className="text-muted-foreground mt-1">
            Manage your customer database and relationships
          </p>
        </div>
        {hasPermission("customers:create") && (
          <Button asChild>
            <Link href="/customers/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Link>
          </Button>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Customers
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered customers
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-500">{metrics.activeCustomers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active customers
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Loyalty Points
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <Star className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{metrics.totalLoyaltyPoints.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total points issued
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Store Credit
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-violet-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-violet-500">{formatIDR(metrics.totalStoreCredit)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total credit issued
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Revenue
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <ShoppingCart className="h-4 w-4 text-blue-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">{formatIDR(metrics.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              From all customers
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
                placeholder="Search customers by name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={customerFilter} onValueChange={setCustomerFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Customers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Customers</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Customers List */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          <CardDescription>
            Browse and manage your customer database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Loyalty</TableHead>
                <TableHead>Purchases</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => {
                const purchaseCount = getPurchaseCount(customer.id);
                return (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          {customer.taxId && (
                            <p className="text-xs text-muted-foreground">
                              Tax ID: {customer.taxId}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {customer.email && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            {customer.email}
                          </div>
                        )}
                        {customer.phone && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            {customer.phone}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {customer.city}, {customer.country}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                        <span className="font-medium">{customer.loyaltyPoints.toLocaleString()}</span>
                      </div>
                      {customer.storeCredit > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Credit: {formatIDR(customer.storeCredit)}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <ShoppingCart className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm font-medium">{purchaseCount} orders</span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Total: {formatIDR(customer.totalPurchases)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={customer.isActive ? "default" : "secondary"}
                        className="font-normal"
                      >
                        {customer.isActive ? "Active" : "Inactive"}
                      </Badge>
                      {customer.isTaxExempt && (
                        <Badge variant="outline" className="mt-1">
                          Tax Exempt
                        </Badge>
                      )}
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
                            onClick={() => handleViewCustomer(customer)}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          {hasPermission("customers:update") && (
                            <DropdownMenuItem asChild>
                              <Link href={`/customers/${customer.id}/edit`}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                          )}
                          {hasPermission("customers:delete") && (
                            <DropdownMenuItem
                              onClick={() => handleDeleteCustomer(customer)}
                              className="text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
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

      {/* Customer Details Dialog */}
      <Dialog open={showCustomerDialog} onOpenChange={setShowCustomerDialog}>
        <DialogContent className="max-w-3xl">
          {selectedCustomer && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  {selectedCustomer.name}
                </DialogTitle>
                <DialogDescription>
                  Customer since {new Date(selectedCustomer.createdAt).toLocaleDateString("id-ID", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-6 py-4">
                  {/* Tabs for different sections */}
                  <Tabs defaultValue="overview">
                    <TabsList>
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="contact">Contact Info</TabsTrigger>
                      <TabsTrigger value="orders">Orders</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      {/* Customer Stats */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card>
                          <CardContent className="pt-4">
                            <div className="text-center">
                              <ShoppingCart className="h-6 w-6 mx-auto mb-2 text-primary" />
                              <p className="text-2xl font-bold">{getPurchaseCount(selectedCustomer.id)}</p>
                              <p className="text-xs text-muted-foreground">Total Orders</p>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="text-center">
                              <CreditCard className="h-6 w-6 mx-auto mb-2 text-emerald-500" />
                              <p className="text-2xl font-bold text-emerald-500">{formatIDR(selectedCustomer.totalPurchases)}</p>
                              <p className="text-xs text-muted-foreground">Total Spent</p>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="text-center">
                              <Star className="h-6 w-6 mx-auto mb-2 text-amber-500" />
                              <p className="text-2xl font-bold text-amber-500">{selectedCustomer.loyaltyPoints.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">Loyalty Points</p>
                            </div>
                          </CardContent>
                        </Card>
                        <Card>
                          <CardContent className="pt-4">
                            <div className="text-center">
                              <CreditCard className="h-6 w-6 mx-auto mb-2 text-violet-500" />
                              <p className="text-2xl font-bold text-violet-500">{formatIDR(selectedCustomer.storeCredit)}</p>
                              <p className="text-xs text-muted-foreground">Store Credit</p>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Basic Info */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-medium">Basic Information</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex justify-between p-3 bg-muted rounded-lg">
                            <span className="text-muted-foreground">Customer ID</span>
                            <span className="font-mono">{selectedCustomer.id}</span>
                          </div>
                          <div className="flex justify-between p-3 bg-muted rounded-lg">
                            <span className="text-muted-foreground">Status</span>
                            <Badge variant={selectedCustomer.isActive ? "default" : "secondary"}>
                              {selectedCustomer.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <div className="flex justify-between p-3 bg-muted rounded-lg">
                            <span className="text-muted-foreground">Tax Exempt</span>
                            <span>{selectedCustomer.isTaxExempt ? "Yes" : "No"}</span>
                          </div>
                          {selectedCustomer.taxId && (
                            <div className="flex justify-between p-3 bg-muted rounded-lg">
                              <span className="text-muted-foreground">Tax ID</span>
                              <span className="font-mono">{selectedCustomer.taxId}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="contact" className="space-y-4">
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm font-medium mb-3">Contact Information</h4>
                          <div className="space-y-3">
                            {selectedCustomer.email && (
                              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                <Mail className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Email</p>
                                  <p className="font-medium">{selectedCustomer.email}</p>
                                </div>
                              </div>
                            )}
                            {selectedCustomer.phone && (
                              <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                                <Phone className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Phone</p>
                                  <p className="font-medium">{selectedCustomer.phone}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium mb-3">Address</h4>
                          <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                            <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="font-medium">{selectedCustomer.address}</p>
                              <p className="text-sm text-muted-foreground">
                                {selectedCustomer.city}, {selectedCustomer.country}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="orders" className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium mb-3">Recent Orders</h4>
                        {(() => {
                          const customerOrders = SALES.filter(
                            (s) => s.customerId === selectedCustomer.id
                          );
                          if (customerOrders.length === 0) {
                            return (
                              <div className="text-center py-8 text-muted-foreground">
                                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                                <p>No orders found</p>
                              </div>
                            );
                          }
                          return (
                            <div className="space-y-2">
                              {customerOrders.slice(0, 5).map((order) => (
                                <div
                                  key={order.id}
                                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                                >
                                  <div>
                                    <p className="font-medium">{order.invoiceNumber}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {new Date(order.createdAt).toLocaleDateString("id-ID", {
                                        year: "numeric",
                                        month: "short",
                                        day: "numeric",
                                      })}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-bold">{formatIDR(order.totalAmount)}</p>
                                    <Badge
                                      variant={
                                        order.status === "COMPLETED"
                                          ? "default"
                                          : "secondary"
                                      }
                                      className="text-xs"
                                    >
                                      {order.status}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCustomerDialog(false)}>
                  Close
                </Button>
                {hasPermission("customers:update") && (
                  <Button asChild>
                    <Link href={`/customers/${selectedCustomer.id}/edit`}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Customer
                    </Link>
                  </Button>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
