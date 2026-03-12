"use client";

/**
 * Products Management Page
 *
 * Features:
 * - Product list with search and filtering
 * - Category filtering
 * - Stock status indicators
 * - Product details dialog
 * - Add/Edit product functionality (UI only)
 */

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreHorizontal,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Edit,
  Trash2,
  Eye,
  Filter,
  ArrowUpDown,
} from "lucide-react";
import { formatIDR, cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { PRODUCTS, CATEGORIES, STOCK_ITEMS } from "@/data/dummy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function ProductsPage() {
  const { hasPermission } = useAuth();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [stockFilter, setStockFilter] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<typeof PRODUCTS[0] | null>(null);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");

  // Get category map
  const categoryMap = useMemo(() => {
    return Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
  }, []);

  // Get stock status for a product
  const getStockStatus = (productId: string) => {
    const stockItem = STOCK_ITEMS.find((s) => s.productId === productId);
    if (!stockItem) return { status: "unknown", quantity: 0 };

    if (stockItem.availableQuantity <= 0) {
      return { status: "out_of_stock", quantity: stockItem.availableQuantity };
    } else if (stockItem.availableQuantity <= stockItem.reorderPoint) {
      return { status: "low_stock", quantity: stockItem.availableQuantity };
    } else {
      return { status: "in_stock", quantity: stockItem.availableQuantity };
    }
  };

  // Filter products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.barcode.includes(searchQuery);

      const matchesCategory =
        selectedCategory === "all" || product.categoryId === selectedCategory;

      const stockStatus = getStockStatus(product.id);
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in_stock" && stockStatus.status === "in_stock") ||
        (stockFilter === "low_stock" && stockStatus.status === "low_stock") ||
        (stockFilter === "out_of_stock" && stockStatus.status === "out_of_stock");

      return matchesSearch && matchesCategory && matchesStock && product.isActive;
    });
  }, [searchQuery, selectedCategory, stockFilter]);

  // Calculate metrics
  const metrics = useMemo(() => {
    const totalProducts = PRODUCTS.length;
    const lowStock = STOCK_ITEMS.filter(
      (s) => s.availableQuantity <= s.reorderPoint && s.availableQuantity > 0
    ).length;
    const outOfStock = STOCK_ITEMS.filter((s) => s.availableQuantity <= 0).length;
    const totalValue = PRODUCTS.reduce((sum, p) => {
      const stock = STOCK_ITEMS.find((s) => s.productId === p.id);
      return sum + p.costPrice * (stock?.quantity ?? 0);
    }, 0);

    return { totalProducts, lowStock, outOfStock, totalValue };
  }, []);

  // Handle view product details
  const handleViewProduct = (product: typeof PRODUCTS[0]) => {
    setSelectedProduct(product);
    setShowProductDialog(true);
  };

  // Handle delete product (mock)
  const handleDeleteProduct = (product: typeof PRODUCTS[0]) => {
    toast.error("Delete functionality is disabled in demo mode");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-1">
            Manage your product catalog and inventory
          </p>
        </div>
        {hasPermission("products:create") && (
          <Button asChild>
            <Link href="/products/new">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Link>
          </Button>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Products
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Package className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalProducts}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Active products in catalog
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Low Stock
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-500">{metrics.lowStock}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Products need reorder
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Out of Stock
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.outOfStock}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Products unavailable
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Inventory Value
            </CardTitle>
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatIDR(metrics.totalValue)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Total stock value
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
                placeholder="Search products by name, SKU, or barcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORIES.filter((c) => !c.parentId).map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={stockFilter} onValueChange={setStockFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Stock Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stock</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>

              <Select value={viewMode} onValueChange={(v) => setViewMode(v as "grid" | "table")}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="table">Table View</SelectItem>
                  <SelectItem value="grid">Grid View</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products List */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <span>Products ({filteredProducts.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {viewMode === "table" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">SKU</TableHead>
                  <TableHead>Product Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => {
                  const stockStatus = getStockStatus(product.id);
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-mono text-xs">
                        {product.sku}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {product.barcode}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-normal">
                          {categoryMap[product.categoryId] || "Unknown"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "font-medium",
                              stockStatus.status === "out_of_stock" &&
                                "text-destructive",
                              stockStatus.status === "low_stock" &&
                                "text-amber-500",
                              stockStatus.status === "in_stock" &&
                                "text-emerald-500"
                            )}
                          >
                            {stockStatus.quantity}
                          </span>
                          {stockStatus.status === "out_of_stock" && (
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                          )}
                          {stockStatus.status === "low_stock" && (
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                          )}
                          {stockStatus.status === "in_stock" && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatIDR(product.sellingPrice)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={product.isActive ? "default" : "secondary"}
                          className="font-normal"
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </Badge>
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
                              onClick={() => handleViewProduct(product)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            {hasPermission("products:update") && (
                              <DropdownMenuItem asChild>
                                <Link href={`/products/${product.id}/edit`}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                            )}
                            {hasPermission("products:delete") && (
                              <DropdownMenuItem
                                onClick={() => handleDeleteProduct(product)}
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
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => {
                const stockStatus = getStockStatus(product.id);
                return (
                  <Card
                    key={product.id}
                    className="cursor-pointer hover:border-primary transition-colors"
                    onClick={() => handleViewProduct(product)}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                        <Package className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium line-clamp-2">{product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {product.sku}
                        </p>
                      </div>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="font-normal text-xs">
                          {categoryMap[product.categoryId] || "Unknown"}
                        </Badge>
                        <Badge
                          variant={
                            stockStatus.status === "out_of_stock"
                              ? "destructive"
                              : stockStatus.status === "low_stock"
                              ? "secondary"
                              : "default"
                          }
                          className="font-normal text-xs"
                        >
                          {stockStatus.quantity} in stock
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-primary font-bold">
                          {formatIDR(product.sellingPrice)}
                        </span>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Details Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="max-w-2xl">
          {selectedProduct && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedProduct.name}</DialogTitle>
                <DialogDescription>
                  {selectedProduct.sku} • {selectedProduct.barcode}
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="max-h-[60vh]">
                <div className="space-y-6 py-4">
                  {/* Product Image */}
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <Package className="h-16 w-16 text-muted-foreground" />
                  </div>

                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-medium mb-2">Basic Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">SKU</span>
                          <span className="font-mono">{selectedProduct.sku}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Barcode</span>
                          <span>{selectedProduct.barcode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Category</span>
                          <Badge variant="secondary">
                            {categoryMap[selectedProduct.categoryId]}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Pricing */}
                    <div>
                      <h4 className="text-sm font-medium mb-2">Pricing</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Cost Price</span>
                          <span>{formatIDR(selectedProduct.costPrice)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Selling Price</span>
                          <span className="font-bold text-primary">
                            {formatIDR(selectedProduct.sellingPrice)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tax Rate</span>
                          <span>{selectedProduct.taxRate ?? 0}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stock Info */}
                  <div>
                    <h4 className="text-sm font-medium mb-2">Stock Information</h4>
                    {(() => {
                      const stockItem = STOCK_ITEMS.find(
                        (s) => s.productId === selectedProduct.id
                      );
                      const status = getStockStatus(selectedProduct.id);
                      return (
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Available Quantity</span>
                            <span
                              className={cn(
                                "font-medium",
                                status.status === "out_of_stock" && "text-destructive",
                                status.status === "low_stock" && "text-amber-500"
                              )}
                            >
                              {stockItem?.availableQuantity ?? 0}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Reserved</span>
                            <span>{stockItem?.reservedQuantity ?? 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Reorder Point</span>
                            <span>{selectedProduct.minStock ?? "N/A"}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Description */}
                  {selectedProduct.description && (
                    <div>
                      <h4 className="text-sm font-medium mb-2">Description</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedProduct.description}
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowProductDialog(false)}>
                  Close
                </Button>
                {hasPermission("products:update") && (
                  <Button asChild>
                    <Link href={`/products/${selectedProduct.id}/edit`}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Product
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
