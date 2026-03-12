"use client";

/**
 * POS (Point of Sale) Page
 * 
 * Main interface for cashiers to process sales.
 * Features:
 * - Product search and filtering
 * - Product grid with quick add
 * - Shopping cart with quantity adjustments
 * - Customer selection
 * - Discount application
 * - Checkout initiation
 */

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  User,
  Tag,
  CreditCard,
  Wallet,
} from "lucide-react";
import { formatIDR, cn } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { PRODUCTS, CATEGORIES } from "@/data/dummy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export default function POSPage() {
  const router = useRouter();
  const { hasPermission } = useAuth();
  const cart = useCart();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showCheckoutDialog, setShowCheckoutDialog] = useState(false);
  const [discountCode, setDiscountCode] = useState("");

  // Filter products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.barcode.includes(searchQuery);
      
      const matchesCategory =
        selectedCategory === "all" || product.categoryId === selectedCategory;
      
      return matchesSearch && matchesCategory && product.isActive;
    });
  }, [searchQuery, selectedCategory]);

  // Handle add to cart
  const handleAddToCart = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (product) {
      cart.addItem(product, 1);
      toast.success(`Added ${product.name} to cart`);
    }
  };

  // Handle checkout
  const handleCheckout = () => {
    if (cart.items.length === 0) {
      toast.error("Cart is empty");
      return;
    }
    setShowCheckoutDialog(true);
  };

  // Apply discount code
  const handleApplyDiscount = () => {
    if (!discountCode) return;
    
    const result = cart.applyDiscount(discountCode);
    if (result.success) {
      toast.success("Discount applied");
    } else {
      toast.error(result.error || "Failed to apply discount");
    }
  };

  // Confirm checkout and redirect to payment
  const handleConfirmCheckout = () => {
    setShowCheckoutDialog(false);
    // In a real app, this would create a sale record
    // For now, redirect to checkout page
    router.push("/pos/checkout");
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-4">
      {/* Left side - Product Grid */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Search and Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products by name, SKU, or barcode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[200px]">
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
            </div>
          </CardContent>
        </Card>

        {/* Product Grid */}
        <Card className="flex-1 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">
              Products ({filteredProducts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full overflow-auto p-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleAddToCart(product.id)}
                >
                  <CardContent className="p-4 space-y-2">
                    <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                      <span className="text-2xl">📦</span>
                    </div>
                    <div>
                      <p className="font-medium text-sm line-clamp-2">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {product.sku}
                      </p>
                      <p className="text-primary font-semibold mt-1">
                        {formatIDR(product.sellingPrice)}
                      </p>
                    </div>
                    <Button size="sm" className="w-full">
                      <Plus className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right side - Cart */}
      <Card className="w-[400px] flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <ShoppingCart className="h-5 w-5 mr-2" />
              Current Sale
            </span>
            <Badge variant="secondary">{cart.itemCount} items</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
          {/* Cart Items */}
          <ScrollArea className="flex-1">
            <div className="space-y-3">
              {cart.items.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Cart is empty</p>
                  <p className="text-sm">Add products to start a sale</p>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 bg-muted rounded-lg"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatIDR(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() =>
                          cart.updateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {item.quantity}
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() =>
                          cart.updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive"
                        onClick={() => cart.removeItem(item.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          {/* Discounts */}
          {cart.items.length > 0 && (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Discount code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  className="pl-10"
                  disabled={cart.discountAmount > 0}
                />
              </div>
              <Button
                variant="outline"
                onClick={handleApplyDiscount}
                disabled={!discountCode || cart.discountAmount > 0}
              >
                Apply
              </Button>
            </div>
          )}

          {/* Totals */}
          <div className="space-y-2 pt-4 border-t">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatIDR(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (11%)</span>
              <span className="font-medium">{formatIDR(cart.taxAmount)}</span>
            </div>
            {cart.discountAmount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>-{formatIDR(cart.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Total</span>
              <span>{formatIDR(cart.totalAmount)}</span>
            </div>
          </div>

          {/* Checkout Button */}
          <Button
            size="lg"
            className="w-full"
            onClick={handleCheckout}
            disabled={cart.items.length === 0}
          >
            <CreditCard className="h-4 w-4 mr-2" />
            Checkout ({formatIDR(cart.totalAmount)})
          </Button>
        </CardContent>
      </Card>

      {/* Checkout Dialog */}
      <Dialog open={showCheckoutDialog} onOpenChange={setShowCheckoutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Sale</DialogTitle>
            <DialogDescription>
              Review the order details before proceeding to payment.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Order Summary</p>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Items</span>
                  <span>{cart.itemCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatIDR(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>{formatIDR(cart.taxAmount)}</span>
                </div>
                {cart.discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-{formatIDR(cart.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-2 border-t">
                  <span>Total</span>
                  <span>{formatIDR(cart.totalAmount)}</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">Payment Method</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-auto py-4">
                  <Wallet className="h-5 w-5 mr-2" />
                  <div className="text-left">
                    <p className="font-medium">Cash</p>
                    <p className="text-xs text-muted-foreground">Manual</p>
                  </div>
                </Button>
                <Button variant="outline" className="h-auto py-4">
                  <CreditCard className="h-5 w-5 mr-2" />
                  <div className="text-left">
                    <p className="font-medium">Card</p>
                    <p className="text-xs text-muted-foreground">Midtrans</p>
                  </div>
                </Button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCheckoutDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmCheckout}>
              Proceed to Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
