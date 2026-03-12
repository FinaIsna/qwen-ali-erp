/**
 * Payment Gateway Service Abstraction
 * 
 * This module provides a unified interface for multiple payment gateways:
 * - Midtrans (Snap)
 * - DOKU (Checkout)
 * 
 * In production, these would make real API calls to the payment providers.
 * For development, we provide mock implementations.
 */

import { config } from "@/lib/env";
import { generateId } from "@/lib/utils";
import {
  type PaymentGateway,
  type PaymentMethod,
  type PaymentStatus,
} from "@/types";

// ============================================================================
// TYPES
// ============================================================================

export interface PaymentTransaction {
  id: string;
  orderId: string;
  gateway: PaymentGateway;
  amount: number;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  transactionId?: string;
  redirectUrl?: string;
  snapToken?: string; // For Midtrans
  checkoutUrl?: string; // For DOKU
  metadata?: Record<string, unknown>;
  createdAt: string;
  expiresAt?: string;
}

export interface PaymentRequest {
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: PaymentItem[];
  paymentMethods?: PaymentMethod[];
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface PaymentItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface PaymentNotification {
  orderId: string;
  transactionId: string;
  status: PaymentStatus;
  paymentMethod?: string;
  amount: number;
  signature: string;
  timestamp: string;
}

// ============================================================================
// PAYMENT GATEWAY INTERFACE
// ============================================================================

export interface PaymentGatewayAdapter {
  /**
   * Create a payment transaction
   */
  createTransaction(request: PaymentRequest): Promise<PaymentTransaction>;

  /**
   * Get transaction status
   */
  getTransactionStatus(transactionId: string): Promise<PaymentStatus>;

  /**
   * Cancel a transaction
   */
  cancelTransaction(transactionId: string): Promise<boolean>;

  /**
   * Refund a transaction
   */
  refundTransaction(transactionId: string, amount?: number): Promise<boolean>;

  /**
   * Verify payment notification (webhook)
   */
  verifyNotification(payload: unknown, signature: string): Promise<boolean>;

  /**
   * Process payment notification
   */
  processNotification(payload: unknown): Promise<PaymentNotification>;
}

// ============================================================================
// MIDTRANS IMPLEMENTATION
// ============================================================================

class MidtransService implements PaymentGatewayAdapter {
  private serverKey: string;
  private clientKey: string;
  private isProduction: boolean;
  private merchantId: string;

  constructor() {
    this.serverKey = config.midtrans.serverKey;
    this.clientKey = config.midtrans.clientKey;
    this.isProduction = config.midtrans.isProduction;
    this.merchantId = config.midtrans.merchantId;
  }

  private getBaseUrl(): string {
    return this.isProduction
      ? "https://api.midtrans.com"
      : "https://api.sandbox.midtrans.com";
  }

  private getSnapUrl(): string {
    return this.isProduction
      ? "https://app.midtrans.com"
      : "https://app.sandbox.midtrans.com";
  }

  async createTransaction(
    request: PaymentRequest
  ): Promise<PaymentTransaction> {
    // In production, this would call Midtrans Snap API
    // POST /snap/v1/transactions

    // Mock implementation for development
    const transactionId = `MID-${generateId()}`;
    const snapToken = `snap-token-${Math.random().toString(36).substring(2)}`;

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      id: generateId("pay-"),
      orderId: request.orderId,
      gateway: "MIDTRANS",
      amount: request.amount,
      status: "PENDING",
      transactionId,
      snapToken,
      redirectUrl: `${this.getSnapUrl()}/snap/v2/${snapToken}`,
      metadata: {
        merchantId: this.merchantId,
        customerName: request.customerName,
        customerEmail: request.customerEmail,
      },
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    };
  }

  async getTransactionStatus(transactionId: string): Promise<PaymentStatus> {
    // In production, this would call Midtrans Core API
    // GET /v2/{transaction_id}/status

    await new Promise((resolve) => setTimeout(resolve, 300));

    // Mock: randomly return success for demo
    const statuses: PaymentStatus[] = ["PENDING", "SUCCESS", "FAILED"];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }

  async cancelTransaction(transactionId: string): Promise<boolean> {
    // In production: POST /v2/{transaction_id}/cancel
    await new Promise((resolve) => setTimeout(resolve, 300));
    return true;
  }

  async refundTransaction(transactionId: string, amount?: number): Promise<boolean> {
    // In production: POST /v2/{transaction_id}/refund
    await new Promise((resolve) => setTimeout(resolve, 500));
    return true;
  }

  async verifyNotification(payload: unknown, signature: string): Promise<boolean> {
    // In production, verify the signature using SHA512(serverKey + orderId)
    // This is a mock implementation
    return !!signature && signature.length > 10;
  }

  async processNotification(payload: unknown): Promise<PaymentNotification> {
    // Process Midtrans webhook notification
    const data = payload as Record<string, unknown>;
    
    const statusMap: Record<string, PaymentStatus> = {
      capture: "SUCCESS",
      settlement: "SUCCESS",
      pending: "PENDING",
      deny: "FAILED",
      expire: "FAILED",
      cancel: "FAILED",
      refund: "REFUNDED",
    };

    const transactionStatus = String(data.transaction_status || "pending");
    
    return {
      orderId: String(data.order_id),
      transactionId: String(data.transaction_id),
      status: statusMap[transactionStatus] || "PENDING",
      paymentMethod: String(data.payment_type),
      amount: Number(data.gross_amount),
      signature: String(data.signature_key),
      timestamp: String(data.transaction_time),
    };
  }
}

// ============================================================================
// DOKU IMPLEMENTATION
// ============================================================================

class DokuService implements PaymentGatewayAdapter {
  private clientId: string;
  private clientSecret: string;
  private baseUrl: string;
  private isProduction: boolean;

  constructor() {
    this.clientId = config.doku.clientId;
    this.clientSecret = config.doku.clientSecret;
    this.baseUrl = config.doku.baseUrl;
    this.isProduction = config.doku.isProduction;
  }

  private getApiUrl(): string {
    return this.isProduction
      ? "https://api.doku.com"
      : "https://api-sandbox.doku.com";
  }

  async createTransaction(
    request: PaymentRequest
  ): Promise<PaymentTransaction> {
    // In production, this would call DOKU Checkout API
    // POST /checkout/v1.0/payment-links

    // Mock implementation for development
    const transactionId = `DOKU-${generateId()}`;
    const checkoutUrl = `${this.getApiUrl()}/checkout/${transactionId}`;

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      id: generateId("pay-"),
      orderId: request.orderId,
      gateway: "DOKU",
      amount: request.amount,
      status: "PENDING",
      transactionId,
      checkoutUrl,
      metadata: {
        clientId: this.clientId,
        customerName: request.customerName,
        customerEmail: request.customerEmail,
        customerPhone: request.customerPhone,
      },
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  async getTransactionStatus(transactionId: string): Promise<PaymentStatus> {
    // In production: GET /checkout/v1.0/payment-links/{transactionId}
    await new Promise((resolve) => setTimeout(resolve, 300));

    const statuses: PaymentStatus[] = ["PENDING", "SUCCESS", "FAILED"];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }

  async cancelTransaction(transactionId: string): Promise<boolean> {
    // In production: POST /checkout/v1.0/payment-links/{transactionId}/cancel
    await new Promise((resolve) => setTimeout(resolve, 300));
    return true;
  }

  async refundTransaction(transactionId: string, amount?: number): Promise<boolean> {
    // In production: POST /refunds/v1.0
    await new Promise((resolve) => setTimeout(resolve, 500));
    return true;
  }

  async verifyNotification(payload: unknown, signature: string): Promise<boolean> {
    // In production, verify using HMAC-SHA256 with client secret
    return !!signature && signature.length > 10;
  }

  async processNotification(payload: unknown): Promise<PaymentNotification> {
    // Process DOKU webhook notification
    const data = payload as Record<string, unknown>;

    const statusMap: Record<string, PaymentStatus> = {
      SUCCESS: "SUCCESS",
      SETTLING: "SUCCESS",
      SETTLED: "SUCCESS",
      PENDING: "PENDING",
      FAILED: "FAILED",
      CANCELLED: "FAILED",
      REFUNDED: "REFUNDED",
    };

    const paymentStatus = String(data.paymentStatus || "PENDING");

    return {
      orderId: String(data.orderId),
      transactionId: String(data.transactionId),
      status: statusMap[paymentStatus] || "PENDING",
      paymentMethod: String(data.paymentMethod),
      amount: Number(data.amount),
      signature: String(data.signature),
      timestamp: String(data.createdAt),
    };
  }
}

// ============================================================================
// PAYMENT SERVICE FACTORY
// ============================================================================

class PaymentService {
  private midtrans: MidtransService;
  private doku: DokuService;

  constructor() {
    this.midtrans = new MidtransService();
    this.doku = new DokuService();
  }

  /**
   * Get the appropriate gateway adapter
   */
  getGateway(gateway: PaymentGateway): PaymentGatewayAdapter {
    switch (gateway) {
      case "MIDTRANS":
        return this.midtrans;
      case "DOKU":
        return this.doku;
      case "MANUAL":
        return this.createManualAdapter();
      default:
        throw new Error(`Unsupported payment gateway: ${gateway}`);
    }
  }

  /**
   * Create a payment transaction
   */
  async createTransaction(
    request: PaymentRequest,
    gateway: PaymentGateway = "MIDTRANS"
  ): Promise<PaymentTransaction> {
    const adapter = this.getGateway(gateway);
    return adapter.createTransaction(request);
  }

  /**
   * Get transaction status from gateway
   */
  async getTransactionStatus(
    transactionId: string,
    gateway: PaymentGateway
  ): Promise<PaymentStatus> {
    const adapter = this.getGateway(gateway);
    return adapter.getTransactionStatus(transactionId);
  }

  /**
   * Cancel a transaction
   */
  async cancelTransaction(
    transactionId: string,
    gateway: PaymentGateway
  ): Promise<boolean> {
    const adapter = this.getGateway(gateway);
    return adapter.cancelTransaction(transactionId);
  }

  /**
   * Refund a transaction
   */
  async refundTransaction(
    transactionId: string,
    gateway: PaymentGateway,
    amount?: number
  ): Promise<boolean> {
    const adapter = this.getGateway(gateway);
    return adapter.refundTransaction(transactionId, amount);
  }

  /**
   * Process webhook notification
   */
  async processNotification(
    payload: unknown,
    gateway: PaymentGateway
  ): Promise<PaymentNotification> {
    const adapter = this.getGateway(gateway);
    return adapter.processNotification(payload);
  }

  /**
   * Create a manual payment adapter (for cash, manual transfer)
   */
  private createManualAdapter(): PaymentGatewayAdapter {
    return {
      async createTransaction(request) {
        return {
          id: generateId("pay-"),
          orderId: request.orderId,
          gateway: "MANUAL",
          amount: request.amount,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        };
      },
      async getTransactionStatus() {
        return "PENDING";
      },
      async cancelTransaction() {
        return true;
      },
      async refundTransaction() {
        return true;
      },
      async verifyNotification() {
        return true;
      },
      async processNotification(payload) {
        const data = payload as Record<string, unknown>;
        return {
          orderId: String(data.orderId),
          transactionId: String(data.transactionId || generateId()),
          status: "SUCCESS",
          amount: Number(data.amount),
          signature: "manual",
          timestamp: new Date().toISOString(),
        };
      },
    };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export const paymentService = new PaymentService();

// Export individual services for direct access if needed
export const midtransService = new MidtransService();
export const dokuService = new DokuService();

// Helper function to get available gateways
export function getAvailableGateways(): PaymentGateway[] {
  const gateways: PaymentGateway[] = [];
  
  if (config.features.enableMidtrans) {
    gateways.push("MIDTRANS");
  }
  
  if (config.features.enableDoku) {
    gateways.push("DOKU");
  }
  
  // Always include manual for cash/manual payments
  gateways.push("MANUAL");
  
  return gateways;
}
