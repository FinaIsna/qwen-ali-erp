"use client";

/**
 * Checkout Page with Payment Gateway Integration
 *
 * Handles payment processing with:
 * - Midtrans Snap
 * - DOKU Checkout
 * - Cash/Manual payment
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  CreditCard,
  Wallet,
  Building2,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { formatIDR, cn } from "@/lib/utils";
import { useCart } from "@/hooks/useCart";
import { useAuth } from "@/hooks/useAuth";
import { paymentService, getAvailableGateways } from "@/lib/payment-service";
import { type PaymentTransaction } from "@/lib/payment-service";
import { type PaymentGateway } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

declare global {
  interface Window {
    snap?: {
      pay: (options: {
        onSuccess?: (result: unknown) => void;
        onPending?: (result: unknown) => void;
        onError?: (result: unknown) => void;
        onClose?: () => void;
      }) => void;
    };
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const cart = useCart();

  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>("MANUAL");
  const [isProcessing, setIsProcessing] = useState(false);
  const [transaction, setTransaction] = useState<PaymentTransaction | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "failed">("idle");

  // Customer details (would come from customer selection in real app)
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");

  const availableGateways = getAvailableGateways();

  // Load Midtrans Snap.js if selected
  const shouldLoadMidtrans = selectedGateway === "MIDTRANS";

  // Initialize Snap when loaded
  useEffect(() => {
    if (window.snap && transaction?.snapToken && paymentStatus === "processing") {
      window.snap.pay({
        onSuccess: () => {
          console.log("Payment success");
          handlePaymentSuccess();
        },
        onPending: () => {
          console.log("Payment pending");
          toast.info("Payment is pending. Please complete the payment.");
        },
        onError: () => {
          console.error("Payment error");
          toast.error("Payment failed. Please try again.");
          setPaymentStatus("failed");
        },
        onClose: () => {
          toast.info("Payment popup closed.");
          setPaymentStatus("idle");
        },
      });
    }
  }, [transaction, paymentStatus]);

  const handlePaymentSuccess = () => {
    setPaymentStatus("success");
    toast.success("Payment successful!");

    // Clear cart after successful payment
    setTimeout(() => {
      cart.clearCart();
      router.push("/pos/receipt");
    }, 2000);
  };

  const handleProcessPayment = async () => {
    if (!customerName || !customerEmail) {
      toast.error("Please fill in customer details");
      return;
    }

    setIsProcessing(true);
    setPaymentStatus("processing");

    try {
      // Create payment request
      const request = {
        orderId: `ORDER-${Date.now()}`,
        amount: cart.totalAmount,
        customerName,
        customerEmail,
        customerPhone,
        items: cart.items.map((item) => ({
          id: item.productId,
          name: item.product.name,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
        callbackUrl: `${window.location.origin}/api/payment/callback`,
      };

      // Create transaction
      const result = await paymentService.createTransaction(request, selectedGateway);
      setTransaction(result);

      if (selectedGateway === "MANUAL") {
        // For manual payment, mark as success immediately
        handlePaymentSuccess();
      } else if (selectedGateway === "DOKU" && result.checkoutUrl) {
        // Redirect to DOKU checkout
        window.location.href = result.checkoutUrl;
      }
      // Midtrans is handled by the useEffect when snap loads
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Failed to process payment");
      setPaymentStatus("failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = () => {
    router.push("/pos");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Load Midtrans Snap.js */}
      {shouldLoadMidtrans && (
        <Script
          src="https://app.sandbox.midtrans.com/snap/snap.js"
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          onLoad={() => {
            console.log("Midtrans Snap.js loaded");
            if (transaction?.snapToken && paymentStatus === "processing") {
              setTimeout(() => {
                if (window.snap) {
                  window.snap.pay({
                    onSuccess: handlePaymentSuccess,
                    onPending: () => {
                      toast.info("Payment is pending");
                    },
                    onError: () => {
                      toast.error("Payment failed");
                      setPaymentStatus("failed");
                    },
                    onClose: () => {
                      setPaymentStatus("idle");
                    },
                  });
                }
              }, 500);
            }
          }}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Checkout</h1>
          <p className="text-muted-foreground">
            Complete your payment to finalize the sale
          </p>
        </div>
        <Button variant="outline" onClick={handleCancel}>
          Cancel
        </Button>
      </div>

      {paymentStatus === "success" ? (
        <Card className="border-green-500 bg-green-50 dark:bg-green-950">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto" />
              <div>
                <h2 className="text-2xl font-bold text-green-800 dark:text-green-200">
                  Payment Successful!
                </h2>
                <p className="text-green-600 dark:text-green-400">
                  Transaction ID: {transaction?.transactionId}
                </p>
              </div>
              <p className="text-muted-foreground">
                Redirecting to receipt...
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Left Column - Payment Details */}
          <div className="space-y-6">
            {/* Customer Details */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Customer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="customer@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone (Optional)</Label>
                  <Input
                    id="phone"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+62 xxx xxxx xxxx"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
                <CardDescription>
                  Click to select your payment method
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {availableGateways.map((gateway) => (
                  <div
                    key={gateway}
                    className={cn(
                      "flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all",
                      selectedGateway === gateway
                        ? "border-primary bg-primary/5 shadow-md"
                        : "hover:bg-muted hover:border-muted-foreground/30"
                    )}
                    onClick={() => setSelectedGateway(gateway)}
                  >
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center transition-colors",
                        selectedGateway === gateway
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {gateway === "MIDTRANS" && <CreditCard className="h-5 w-5" />}
                      {gateway === "DOKU" && <Building2 className="h-5 w-5" />}
                      {gateway === "MANUAL" && <Wallet className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {gateway === "MIDTRANS" && "Midtrans"}
                        {gateway === "DOKU" && "DOKU"}
                        {gateway === "MANUAL" && "Cash / Manual"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {gateway === "MIDTRANS" && "Cards, E-Wallets"}
                        {gateway === "DOKU" && "Bank Transfer, QRIS"}
                        {gateway === "MANUAL" && "Cash payment"}
                      </p>
                    </div>
                    <CheckCircle2
                      className={cn(
                        "h-5 w-5 transition-colors",
                        selectedGateway === gateway
                          ? "text-primary"
                          : "text-transparent"
                      )}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-2 max-h-64 overflow-auto">
                  {cart.items.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No items in cart
                    </p>
                  ) : (
                    cart.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="truncate">
                          {item.product.name} × {item.quantity}
                        </span>
                        <span className="font-medium">{formatIDR(item.total)}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatIDR(cart.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>{formatIDR(cart.taxAmount)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{formatIDR(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span>{formatIDR(cart.totalAmount)}</span>
                  </div>
                </div>

                {/* Pay Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleProcessPayment}
                  disabled={isProcessing || paymentStatus === "processing" || cart.items.length === 0}
                >
                  {isProcessing || paymentStatus === "processing" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay {formatIDR(cart.totalAmount)}
                    </>
                  )}
                </Button>

                {paymentStatus === "failed" && (
                  <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg">
                    <AlertCircle className="h-4 w-4" />
                    Payment failed. Please try again.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
