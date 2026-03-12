/**
 * Core Type Definitions for ERP POS System
 */

import { type Role, type Permission } from "@/lib/rbac";

// ============================================================================
// USER & AUTHENTICATION
// ============================================================================

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  storeId?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  user: User;
  session: Session;
}

// ============================================================================
// STORE & ORGANIZATION
// ============================================================================

export interface Store {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  email: string;
  taxId?: string;
  currency: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Register {
  id: string;
  storeId: string;
  name: string;
  code: string;
  isActive: boolean;
}

// ============================================================================
// PRODUCTS
// ============================================================================

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  description?: string;
  categoryId: string;
  brandId?: string;
  unitId: string;
  costPrice: number;
  sellingPrice: number;
  taxRate?: number;
  minStock?: number;
  maxStock?: number;
  isActive: boolean;
  images?: ProductImage[];
  variants?: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  url: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  barcode: string;
  name: string;
  attributes: Record<string, string>; // e.g., { size: "L", color: "Red" }
  costPrice: number;
  sellingPrice: number;
  stock: number;
}

export interface Category {
  id: string;
  name: string;
  parentId?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Brand {
  id: string;
  name: string;
  logoUrl?: string;
  isActive: boolean;
}

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  conversionFactor?: number;
}

// ============================================================================
// INVENTORY
// ============================================================================

export interface StockItem {
  id: string;
  storeId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  reorderPoint: number;
  lastCountedAt?: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  storeId: string;
  productId: string;
  variantId?: string;
  type: StockMovementType;
  quantity: number;
  referenceType: string;
  referenceId: string;
  reason?: string;
  performedBy: string;
  createdAt: string;
}

export type StockMovementType =
  | "IN"
  | "OUT"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "ADJUSTMENT"
  | "RETURN"
  | "DAMAGED";

export interface PurchaseOrder {
  id: string;
  storeId: string;
  supplierId: string;
  orderNumber: string;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  expectedDate: string;
  receivedDate?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type PurchaseOrderStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "ORDERED"
  | "PARTIAL_RECEIVED"
  | "RECEIVED"
  | "CANCELLED";

export interface PurchaseOrderItem {
  id: string;
  purchaseOrderId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  receivedQuantity: number;
  unitCost: number;
  subtotal: number;
}

export interface TransferOrder {
  id: string;
  fromStoreId: string;
  toStoreId: string;
  transferNumber: string;
  status: TransferOrderStatus;
  items: TransferOrderItem[];
  shippedAt?: string;
  receivedAt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type TransferOrderStatus =
  | "DRAFT"
  | "PENDING"
  | "APPROVED"
  | "IN_TRANSIT"
  | "RECEIVED"
  | "CANCELLED";

export interface TransferOrderItem {
  id: string;
  transferOrderId: string;
  productId: string;
  variantId?: string;
  quantity: number;
  receivedQuantity: number;
}

// ============================================================================
// SALES & TRANSACTIONS
// ============================================================================

export interface Sale {
  id: string;
  storeId: string;
  registerId: string;
  invoiceNumber: string;
  status: SaleStatus;
  customerId?: string;
  cashierId: string;
  items: SaleItem[];
  subtotal: number;
  discountAmount: number;
  discountReason?: string;
  taxAmount: number;
  totalAmount: number;
  payments: Payment[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type SaleStatus =
  | "DRAFT"
  | "COMPLETED"
  | "VOIDED"
  | "REFUNDED"
  | "PARTIAL_REFUNDED"
  | "ON_HOLD";

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  variantId?: string;
  name: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  taxAmount: number;
  subtotal: number;
  total: number;
}

export interface Cart {
  id: string;
  storeId: string;
  registerId: string;
  customerId?: string;
  items: CartItem[];
  discountCode?: string;
  discountAmount: number;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  notes?: string;
  holdUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number;
  subtotal: number;
  total: number;
}

// ============================================================================
// PAYMENTS
// ============================================================================

export interface Payment {
  id: string;
  saleId: string;
  method: PaymentMethod;
  gateway?: PaymentGateway;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  gatewayResponse?: Record<string, unknown>;
  paidAt?: string;
  createdAt: string;
}

export type PaymentMethod =
  | "CASH"
  | "CREDIT_CARD"
  | "DEBIT_CARD"
  | "E_WALLET"
  | "BANK_TRANSFER"
  | "QRIS"
  | "STORE_CREDIT"
  | "SPLIT";

export type PaymentGateway = "MIDTRANS" | "DOKU" | "STRIPE" | "MANUAL";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface PaymentGatewayConfig {
  provider: PaymentGateway;
  isEnabled: boolean;
  config: Record<string, string>;
}

// ============================================================================
// RETURNS & REFUNDS
// ============================================================================

export interface Return {
  id: string;
  storeId: string;
  saleId: string;
  returnNumber: string;
  status: ReturnStatus;
  items: ReturnItem[];
  reason: string;
  notes?: string;
  refundAmount: number;
  refundMethod: RefundMethod;
  processedBy: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReturnStatus = "PENDING" | "APPROVED" | "REJECTED" | "COMPLETED";

export type RefundMethod = "ORIGINAL" | "STORE_CREDIT" | "EXCHANGE";

export interface ReturnItem {
  id: string;
  returnId: string;
  saleItemId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  restocked: boolean;
}

// ============================================================================
// CUSTOMERS
// ============================================================================

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  taxId?: string;
  isTaxExempt: boolean;
  loyaltyPoints: number;
  storeCredit: number;
  totalPurchases: number;
  lastPurchaseAt?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerGroup {
  id: string;
  name: string;
  discountRate: number;
  priceListId?: string;
}

// ============================================================================
// SUPPLIERS
// ============================================================================

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  address: string;
  taxId?: string;
  paymentTerms: number; // days
  currency: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// REPORTS & ANALYTICS
// ============================================================================

export interface SalesReport {
  period: string;
  totalSales: number;
  totalTransactions: number;
  averageTransactionValue: number;
  totalDiscount: number;
  totalTax: number;
  totalRefunds: number;
  netSales: number;
  byPaymentMethod: Record<string, number>;
  byCategory: Record<string, number>;
  byProduct: Record<string, number>;
  byCashier: Record<string, number>;
}

export interface InventoryReport {
  period: string;
  totalValue: number;
  totalItems: number;
  lowStockItems: number;
  outOfStockItems: number;
  movements: StockMovement[];
  adjustments: StockMovement[];
}

export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
}

// ============================================================================
// API RESPONSES
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

// ============================================================================
// PAGINATION
// ============================================================================

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
  search?: string;
  filters?: Record<string, unknown>;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
