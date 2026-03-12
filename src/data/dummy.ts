/**
 * Dummy Data for Development and Testing
 * 
 * This module provides mock data for all entities in the POS system.
 * In production, this data would come from the backend API.
 */

import {
  type Product,
  type Category,
  type Customer,
  type Supplier,
  type Sale,
  type StockItem,
  type Store,
  type User,
} from "@/types";
import { type Role } from "@/lib/rbac";

// ============================================================================
// STORES
// ============================================================================

export const STORES: Store[] = [
  {
    id: "store-1",
    name: "Jakarta Central Store",
    code: "JKT-001",
    address: "Jl. Sudirman No. 123, Jakarta Pusat",
    phone: "+62 21 5551234",
    email: "jakarta@pos.com",
    taxId: "01.234.567.8-901.000",
    currency: "IDR",
    timezone: "Asia/Jakarta",
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "store-2",
    name: "Surabaya Store",
    code: "SBY-001",
    address: "Jl. Basuki Rahmat No. 456, Surabaya",
    phone: "+62 31 5555678",
    email: "surabaya@pos.com",
    taxId: "01.234.567.8-902.000",
    currency: "IDR",
    timezone: "Asia/Jakarta",
    isActive: true,
    createdAt: "2025-02-01T00:00:00Z",
    updatedAt: "2025-02-01T00:00:00Z",
  },
];

// ============================================================================
// USERS
// ============================================================================

export const USERS: User[] = [
  {
    id: "user-1",
    email: "admin@pos.com",
    name: "Super Admin",
    role: "super_admin" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/admin.png",
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    lastLoginAt: "2026-03-07T08:00:00Z",
  },
  {
    id: "user-2",
    email: "manager@pos.com",
    name: "Store Manager",
    role: "store_manager" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/manager.png",
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
    lastLoginAt: "2026-03-07T07:30:00Z",
  },
  {
    id: "user-3",
    email: "cashier@pos.com",
    name: "John Cashier",
    role: "cashier" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/cashier.png",
    isActive: true,
    createdAt: "2025-01-15T00:00:00Z",
    updatedAt: "2025-01-15T00:00:00Z",
    lastLoginAt: "2026-03-07T06:00:00Z",
  },
  {
    id: "user-4",
    email: "inventory@pos.com",
    name: "Jane Inventory",
    role: "inventory_manager" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/inventory.png",
    isActive: true,
    createdAt: "2025-01-10T00:00:00Z",
    updatedAt: "2025-01-10T00:00:00Z",
    lastLoginAt: "2026-03-06T16:00:00Z",
  },
  {
    id: "user-5",
    email: "accountant@pos.com",
    name: "Bob Accountant",
    role: "accountant" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/accountant.png",
    isActive: true,
    createdAt: "2025-01-05T00:00:00Z",
    updatedAt: "2025-01-05T00:00:00Z",
    lastLoginAt: "2026-03-06T17:00:00Z",
  },
];

// ============================================================================
// CATEGORIES
// ============================================================================

export const CATEGORIES: Category[] = [
  { id: "cat-1", name: "Electronics", parentId: undefined, sortOrder: 1, isActive: true },
  { id: "cat-2", name: "Smartphones", parentId: "cat-1", sortOrder: 1, isActive: true },
  { id: "cat-3", name: "Laptops", parentId: "cat-1", sortOrder: 2, isActive: true },
  { id: "cat-4", name: "Accessories", parentId: "cat-1", sortOrder: 3, isActive: true },
  { id: "cat-5", name: "Food & Beverage", parentId: undefined, sortOrder: 2, isActive: true },
  { id: "cat-6", name: "Snacks", parentId: "cat-5", sortOrder: 1, isActive: true },
  { id: "cat-7", name: "Beverages", parentId: "cat-5", sortOrder: 2, isActive: true },
  { id: "cat-8", name: "Clothing", parentId: undefined, sortOrder: 3, isActive: true },
  { id: "cat-9", name: "Men", parentId: "cat-8", sortOrder: 1, isActive: true },
  { id: "cat-10", name: "Women", parentId: "cat-8", sortOrder: 2, isActive: true },
  { id: "cat-11", name: "Home & Living", parentId: undefined, sortOrder: 4, isActive: true },
  { id: "cat-12", name: "Books", parentId: undefined, sortOrder: 5, isActive: true },
];

// ============================================================================
// PRODUCTS
// ============================================================================

export const PRODUCTS: Product[] = [
  {
    id: "prod-1",
    sku: "ELEC-IPHONE-15-128-BLK",
    barcode: "8901234567890",
    name: "iPhone 15 128GB Black",
    description: "Latest iPhone with A16 Bionic chip",
    categoryId: "cat-2",
    brandId: "brand-apple",
    unitId: "unit-pcs",
    costPrice: 12000000,
    sellingPrice: 15999000,
    taxRate: 11,
    minStock: 5,
    maxStock: 50,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-2",
    sku: "ELEC-IPHONE-15-256-BLU",
    barcode: "8901234567891",
    name: "iPhone 15 256GB Blue",
    description: "Latest iPhone with A16 Bionic chip, 256GB storage",
    categoryId: "cat-2",
    brandId: "brand-apple",
    unitId: "unit-pcs",
    costPrice: 13500000,
    sellingPrice: 17999000,
    taxRate: 11,
    minStock: 5,
    maxStock: 50,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-3",
    sku: "ELEC-MACBOOK-AIR-M2",
    barcode: "8901234567892",
    name: "MacBook Air M2 13 inch",
    description: "Ultra-thin laptop with M2 chip",
    categoryId: "cat-3",
    brandId: "brand-apple",
    unitId: "unit-pcs",
    costPrice: 16000000,
    sellingPrice: 19999000,
    taxRate: 11,
    minStock: 3,
    maxStock: 20,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-4",
    sku: "ELEC-AIRPODS-PRO-2",
    barcode: "8901234567893",
    name: "AirPods Pro 2nd Gen",
    description: "Premium wireless earbuds with ANC",
    categoryId: "cat-4",
    brandId: "brand-apple",
    unitId: "unit-pcs",
    costPrice: 3200000,
    sellingPrice: 3999000,
    taxRate: 11,
    minStock: 10,
    maxStock: 100,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-5",
    sku: "F&B-KOPI-INSTANT-24",
    barcode: "8901234567894",
    name: "Kopi Instant Box 24 Sachets",
    description: "Premium instant coffee mix",
    categoryId: "cat-7",
    brandId: "brand-local",
    unitId: "unit-box",
    costPrice: 45000,
    sellingPrice: 65000,
    taxRate: 11,
    minStock: 50,
    maxStock: 500,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-6",
    sku: "F&B-TEH-BOTOL-48",
    barcode: "8901234567895",
    name: "Teh Botol Sosro 480ml (1 Dus)",
    description: "Ready to drink jasmine tea",
    categoryId: "cat-7",
    brandId: "brand-sosro",
    unitId: "unit-dus",
    costPrice: 85000,
    sellingPrice: 110000,
    taxRate: 11,
    minStock: 30,
    maxStock: 300,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-7",
    sku: "CLTH-KAOS-POL-PUTIH-L",
    barcode: "8901234567896",
    name: "Kaos Polos Putih Size L",
    description: "100% Cotton plain white t-shirt",
    categoryId: "cat-9",
    brandId: "brand-generic",
    unitId: "unit-pcs",
    costPrice: 35000,
    sellingPrice: 59000,
    taxRate: 11,
    minStock: 50,
    maxStock: 500,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-8",
    sku: "CLTH-KAOS-POL-HITAM-L",
    barcode: "8901234567897",
    name: "Kaos Polos Hitam Size L",
    description: "100% Cotton plain black t-shirt",
    categoryId: "cat-9",
    brandId: "brand-generic",
    unitId: "unit-pcs",
    costPrice: 35000,
    sellingPrice: 59000,
    taxRate: 11,
    minStock: 50,
    maxStock: 500,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-9",
    sku: "BOOK-CLEAN-CODE",
    barcode: "9780132350884",
    name: "Clean Code: A Handbook of Agile Software Craftsmanship",
    description: "By Robert C. Martin",
    categoryId: "cat-12",
    brandId: "brand-prentice-hall",
    unitId: "unit-pcs",
    costPrice: 450000,
    sellingPrice: 599000,
    taxRate: 11,
    minStock: 10,
    maxStock: 50,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
  {
    id: "prod-10",
    sku: "HOME-LAMP-DESK-LED",
    barcode: "8901234567898",
    name: "LED Desk Lamp Adjustable",
    description: "Dimmable LED desk lamp with USB charging port",
    categoryId: "cat-11",
    brandId: "brand-generic",
    unitId: "unit-pcs",
    costPrice: 120000,
    sellingPrice: 199000,
    taxRate: 11,
    minStock: 20,
    maxStock: 100,
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-03-01T00:00:00Z",
  },
];

// ============================================================================
// STOCK ITEMS
// ============================================================================

export const STOCK_ITEMS: StockItem[] = PRODUCTS.map((product, index) => ({
  id: `stock-${product.id}`,
  storeId: "store-1",
  productId: product.id,
  quantity: 50 + index * 10,
  reservedQuantity: Math.floor(Math.random() * 5),
  availableQuantity: 50 + index * 10 - Math.floor(Math.random() * 5),
  reorderPoint: product.minStock ?? 10,
  lastCountedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

// ============================================================================
// CUSTOMERS
// ============================================================================

export const CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Ahmad Wijaya",
    email: "ahmad.wijaya@email.com",
    phone: "+62 812 3456 7890",
    address: "Jl. Merdeka No. 123, Jakarta",
    city: "Jakarta",
    country: "Indonesia",
    taxId: "01.234.567.8-001.000",
    isTaxExempt: false,
    loyaltyPoints: 1500,
    storeCredit: 0,
    totalPurchases: 25000000,
    lastPurchaseAt: "2026-03-05T10:00:00Z",
    isActive: true,
    createdAt: "2025-06-01T00:00:00Z",
    updatedAt: "2026-03-05T10:00:00Z",
  },
  {
    id: "cust-2",
    name: "Siti Nurhaliza",
    email: "siti.nur@email.com",
    phone: "+62 813 4567 8901",
    address: "Jl. Sudirman No. 456, Jakarta",
    city: "Jakarta",
    country: "Indonesia",
    taxId: "",
    isTaxExempt: false,
    loyaltyPoints: 2300,
    storeCredit: 500000,
    totalPurchases: 45000000,
    lastPurchaseAt: "2026-03-06T14:30:00Z",
    isActive: true,
    createdAt: "2025-03-15T00:00:00Z",
    updatedAt: "2026-03-06T14:30:00Z",
  },
  {
    id: "cust-3",
    name: "Budi Santoso",
    email: "budi.santoso@email.com",
    phone: "+62 814 5678 9012",
    address: "Jl. Gatot Subroto No. 789, Jakarta",
    city: "Jakarta",
    country: "Indonesia",
    taxId: "",
    isTaxExempt: false,
    loyaltyPoints: 850,
    storeCredit: 0,
    totalPurchases: 8500000,
    lastPurchaseAt: "2026-03-01T09:15:00Z",
    isActive: true,
    createdAt: "2025-09-20T00:00:00Z",
    updatedAt: "2026-03-01T09:15:00Z",
  },
  {
    id: "cust-4",
    name: "PT Teknologi Indonesia",
    email: "procurement@teknologi.co.id",
    phone: "+62 21 5551234",
    address: "Gedung Teknologi, Jl. HR Rasuna Said, Jakarta",
    city: "Jakarta",
    country: "Indonesia",
    taxId: "01.234.567.8-100.000",
    isTaxExempt: false,
    loyaltyPoints: 5000,
    storeCredit: 10000000,
    totalPurchases: 150000000,
    lastPurchaseAt: "2026-03-07T08:00:00Z",
    isActive: true,
    createdAt: "2025-01-10T00:00:00Z",
    updatedAt: "2026-03-07T08:00:00Z",
  },
  {
    id: "cust-5",
    name: "Dewi Lestari",
    email: "dewi.lestari@email.com",
    phone: "+62 815 6789 0123",
    address: "Jl. Thamrin No. 321, Jakarta",
    city: "Jakarta",
    country: "Indonesia",
    taxId: "",
    isTaxExempt: false,
    loyaltyPoints: 420,
    storeCredit: 0,
    totalPurchases: 3200000,
    lastPurchaseAt: "2026-02-28T16:45:00Z",
    isActive: true,
    createdAt: "2025-11-05T00:00:00Z",
    updatedAt: "2026-02-28T16:45:00Z",
  },
];

// ============================================================================
// SUPPLIERS
// ============================================================================

export const SUPPLIERS: Supplier[] = [
  {
    id: "sup-1",
    name: "PT Distribusi Elektronik Indonesia",
    contactName: "Hendra Wijaya",
    email: "sales@distribusi-elektronik.co.id",
    phone: "+62 21 6543210",
    address: "Jl. Industri Raya No. 100, Jakarta",
    taxId: "01.234.567.8-200.000",
    paymentTerms: 30,
    currency: "IDR",
    isActive: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sup-2",
    name: "CV Sumber Makmur",
    contactName: "Linda Tan",
    email: "order@sumbermakmur.co.id",
    phone: "+62 21 7654321",
    address: "Jl. Pemasaran No. 50, Jakarta",
    taxId: "01.234.567.8-201.000",
    paymentTerms: 14,
    currency: "IDR",
    isActive: true,
    createdAt: "2025-02-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "sup-3",
    name: "PT Global Tech Supplies",
    contactName: "Michael Chen",
    email: "sales@globaltech.co.id",
    phone: "+62 21 8765432",
    address: "Jl. Teknologi No. 88, Jakarta",
    taxId: "01.234.567.8-202.000",
    paymentTerms: 45,
    currency: "IDR",
    isActive: true,
    createdAt: "2025-03-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

// ============================================================================
// SALES (Recent Transactions)
// ============================================================================

export const SALES: Sale[] = [
  {
    id: "sale-1",
    storeId: "store-1",
    registerId: "reg-1",
    invoiceNumber: "INV-2026030701",
    status: "COMPLETED",
    customerId: "cust-1",
    cashierId: "user-3",
    items: [
      {
        id: "item-1",
        saleId: "sale-1",
        productId: "prod-1",
        name: "iPhone 15 128GB Black",
        sku: "ELEC-IPHONE-15-128-BLK",
        quantity: 1,
        unitPrice: 15999000,
        discountAmount: 0,
        taxRate: 11,
        taxAmount: 1759890,
        subtotal: 15999000,
        total: 17758890,
      },
      {
        id: "item-2",
        saleId: "sale-1",
        productId: "prod-4",
        name: "AirPods Pro 2nd Gen",
        sku: "ELEC-AIRPODS-PRO-2",
        quantity: 1,
        unitPrice: 3999000,
        discountAmount: 0,
        taxRate: 11,
        taxAmount: 439890,
        subtotal: 3999000,
        total: 4438890,
      },
    ],
    subtotal: 19998000,
    discountAmount: 0,
    taxAmount: 2199780,
    totalAmount: 22197780,
    payments: [
      {
        id: "pay-1",
        saleId: "sale-1",
        method: "CREDIT_CARD",
        gateway: "MIDTRANS",
        amount: 22197780,
        status: "SUCCESS",
        transactionId: "MID-2026030701-ABC123",
        paidAt: "2026-03-07T10:30:00Z",
        createdAt: "2026-03-07T10:29:00Z",
      },
    ],
    createdAt: "2026-03-07T10:28:00Z",
    updatedAt: "2026-03-07T10:30:00Z",
  },
  {
    id: "sale-2",
    storeId: "store-1",
    registerId: "reg-1",
    invoiceNumber: "INV-2026030702",
    status: "COMPLETED",
    customerId: "cust-2",
    cashierId: "user-3",
    items: [
      {
        id: "item-3",
        saleId: "sale-2",
        productId: "prod-5",
        name: "Kopi Instant Box 24 Sachets",
        sku: "F&B-KOPI-INSTANT-24",
        quantity: 5,
        unitPrice: 65000,
        discountAmount: 5000,
        taxRate: 11,
        taxAmount: 30250,
        subtotal: 325000,
        total: 355250,
      },
      {
        id: "item-4",
        saleId: "sale-2",
        productId: "prod-6",
        name: "Teh Botol Sosro 480ml (1 Dus)",
        sku: "F&B-TEH-BOTOL-48",
        quantity: 3,
        unitPrice: 110000,
        discountAmount: 0,
        taxRate: 11,
        taxAmount: 36300,
        subtotal: 330000,
        total: 366300,
      },
    ],
    subtotal: 655000,
    discountAmount: 5000,
    taxAmount: 66550,
    totalAmount: 721550,
    payments: [
      {
        id: "pay-2",
        saleId: "sale-2",
        method: "CASH",
        amount: 721550,
        status: "SUCCESS",
        paidAt: "2026-03-07T11:15:00Z",
        createdAt: "2026-03-07T11:14:00Z",
      },
    ],
    createdAt: "2026-03-07T11:14:00Z",
    updatedAt: "2026-03-07T11:15:00Z",
  },
  {
    id: "sale-3",
    storeId: "store-1",
    registerId: "reg-2",
    invoiceNumber: "INV-2026030601",
    status: "COMPLETED",
    customerId: "cust-4",
    cashierId: "user-3",
    items: [
      {
        id: "item-5",
        saleId: "sale-3",
        productId: "prod-3",
        name: "MacBook Air M2 13 inch",
        sku: "ELEC-MACBOOK-AIR-M2",
        quantity: 2,
        unitPrice: 19999000,
        discountAmount: 500000,
        taxRate: 11,
        taxAmount: 4344780,
        subtotal: 39998000,
        total: 44342780,
      },
    ],
    subtotal: 39998000,
    discountAmount: 500000,
    taxAmount: 4344780,
    totalAmount: 44342780,
    payments: [
      {
        id: "pay-3",
        saleId: "sale-3",
        method: "BANK_TRANSFER",
        gateway: "DOKU",
        amount: 44342780,
        status: "SUCCESS",
        transactionId: "DOKU-2026030601-XYZ789",
        paidAt: "2026-03-06T14:00:00Z",
        createdAt: "2026-03-06T13:55:00Z",
      },
    ],
    createdAt: "2026-03-06T13:50:00Z",
    updatedAt: "2026-03-06T14:00:00Z",
  },
];

// ============================================================================
// EXPORT ALL DATA
// ============================================================================

export const dummyData = {
  stores: STORES,
  users: USERS,
  categories: CATEGORIES,
  products: PRODUCTS,
  stockItems: STOCK_ITEMS,
  customers: CUSTOMERS,
  suppliers: SUPPLIERS,
  sales: SALES,
};

// Helper functions to get data
export function getProducts() {
  return PRODUCTS;
}

export function getProductById(id: string) {
  return PRODUCTS.find((p) => p.id === id);
}

export function getCustomers() {
  return CUSTOMERS;
}

export function getCustomerById(id: string) {
  return CUSTOMERS.find((c) => c.id === id);
}

export function getSales() {
  return SALES;
}

export function getSalesByStore(storeId: string) {
  return SALES.filter((s) => s.storeId === storeId);
}

export function getStockItems() {
  return STOCK_ITEMS;
}

export function getCategories() {
  return CATEGORIES;
}

export function getSuppliers() {
  return SUPPLIERS;
}
