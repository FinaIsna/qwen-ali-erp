"use client";

/**
 * POS Receipt Page
 *
 * Displays a receipt after successful checkout.
 * Features:
 * - Receipt preview
 * - Print functionality
 * - Email receipt option
 * - New sale button
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Printer,
  Mail,
  Download,
  ShoppingCart,
  Plus,
  Home,
} from "lucide-react";
import { formatIDR } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { SALES } from "@/data/dummy";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function ReceiptPage() {
  const router = useRouter();
  const { user } = useAuth();
  const cart = useCart();

  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [email, setEmail] = useState("");
  const [isPrintReady, setIsPrintReady] = useState(false);

  // Get the latest sale (in real app, this would come from URL params or API)
  const latestSale = SALES[0];

  useEffect(() => {
    setIsPrintReady(true);
  }, []);

  const handlePrint = () => {
    window.print();
    toast.success("Printing receipt...");
  };

  const handleEmailReceipt = () => {
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success(`Receipt sent to ${email}`);
    setShowEmailDialog(false);
    setEmail("");
  };

  const handleDownload = () => {
    toast.success("Downloading receipt... (demo)");
  };

  const handleNewSale = () => {
    cart.clearCart();
    router.push("/pos");
  };

  const handleGoDashboard = () => {
    router.push("/dashboard");
  };

  if (!latestSale) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">No Receipt Found</h2>
        <p className="text-muted-foreground mb-4">
          No recent transaction found
        </p>
        <Button onClick={() => router.push("/pos")}>
          <Plus className="h-4 w-4 mr-2" />
          New Sale
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Success Banner */}
      <Card className="border-emerald-500 bg-emerald-50 dark:bg-emerald-950">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <CheckCircle2 className="h-16 w-16 text-emerald-600 mx-auto" />
            <div>
              <h1 className="text-3xl font-bold text-emerald-800 dark:text-emerald-200">
                Payment Successful!
              </h1>
              <p className="text-emerald-600 dark:text-emerald-400 mt-2">
                Transaction completed successfully
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Receipt */}
      <Card className="print:shadow-none print:border-2">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Receipt
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Thank you for your purchase!
              </p>
            </div>
            <Badge variant="default" className="text-sm px-4 py-2">
              {latestSale.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Store Info */}
          <div className="text-center pb-4 border-b">
            <h2 className="text-xl font-bold">ERP POS Store</h2>
            <p className="text-sm text-muted-foreground">
              Jl. Sudirman No. 123, Jakarta Pusat
            </p>
            <p className="text-sm text-muted-foreground">
              Telp: +62 21 5551234
            </p>
          </div>

          {/* Transaction Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Invoice Number</p>
              <p className="font-mono font-bold">{latestSale.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Date & Time</p>
              <p>
                {new Date(latestSale.createdAt).toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}{" "}
                {new Date(latestSale.createdAt).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Customer</p>
              <p className="font-medium">
                {latestSale.customerId ? "Registered Customer" : "Walk-in Customer"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Cashier</p>
              <p className="font-medium">{user?.name || "Cashier"}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border-t border-b py-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 font-medium">Item</th>
                  <th className="text-center font-medium">Qty</th>
                  <th className="text-right font-medium">Price</th>
                  <th className="text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {latestSale.items.map((item) => (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-3">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">{item.sku}</p>
                    </td>
                    <td className="text-center">{item.quantity}</td>
                    <td className="text-right">{formatIDR(item.unitPrice)}</td>
                    <td className="text-right font-medium">
                      {formatIDR(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">{formatIDR(latestSale.subtotal)}</span>
            </div>
            {latestSale.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatIDR(latestSale.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax ({latestSale.taxAmount / latestSale.subtotal * 100}%)</span>
              <span className="font-medium">{formatIDR(latestSale.taxAmount)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t">
              <span>Total</span>
              <span>{formatIDR(latestSale.totalAmount)}</span>
            </div>
          </div>

          {/* Payment Info */}
          {latestSale.payments[0] && (
            <div className="bg-muted p-4 rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium">
                  {latestSale.payments[0].method.replace("_", " ")}
                </span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-muted-foreground">Payment Status</span>
                <Badge variant="outline" className="font-normal">
                  {latestSale.payments[0].status}
                </Badge>
              </div>
              {latestSale.payments[0].transactionId && (
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Transaction ID</span>
                  <span className="font-mono text-xs">
                    {latestSale.payments[0].transactionId}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="text-center pt-4 border-t text-sm text-muted-foreground">
            <p>Items purchased are subject to return policy.</p>
            <p>For inquiries, please contact customer service.</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 print:hidden">
        <Button onClick={handlePrint} className="flex-1">
          <Printer className="h-4 w-4 mr-2" />
          Print Receipt
        </Button>
        <Button variant="outline" onClick={() => setShowEmailDialog(true)} className="flex-1">
          <Mail className="h-4 w-4 mr-2" />
          Email Receipt
        </Button>
        <Button variant="outline" onClick={handleDownload}>
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </div>

      {/* New Sale / Dashboard */}
      <div className="flex flex-wrap gap-3 print:hidden">
        <Button onClick={handleNewSale} variant="default" className="flex-1">
          <Plus className="h-4 w-4 mr-2" />
          New Sale
        </Button>
        <Button onClick={handleGoDashboard} variant="outline" className="flex-1">
          <Home className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      {/* Email Dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Email Receipt</DialogTitle>
            <DialogDescription>
              Enter the email address to send the receipt to.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="customer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEmailDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleEmailReceipt}>
              <Mail className="h-4 w-4 mr-2" />
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:border-2 {
            border-width: 2px !important;
          }
          /* Show only the receipt card */
          .max-w-3xl > *:nth-child(2),
          .max-w-3xl > *:nth-child(2) * {
            visibility: visible;
          }
          .max-w-3xl > *:nth-child(2) {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
