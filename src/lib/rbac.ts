/**
 * RBAC (Role-Based Access Control) Types and Configuration
 * 
 * This module defines all roles, permissions, and access control rules
 * for the ERP-grade POS system.
 */

// ============================================================================
// ROLE DEFINITIONS
// ============================================================================

/**
 * Available roles in the system
 */
export const ROLES = {
  SUPER_ADMIN: "super_admin",
  STORE_MANAGER: "store_manager",
  CASHIER: "cashier",
  INVENTORY_MANAGER: "inventory_manager",
  ACCOUNTANT: "accountant",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/**
 * Human-readable role labels
 */
export const ROLE_LABELS: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]: "Super Administrator",
  [ROLES.STORE_MANAGER]: "Store Manager",
  [ROLES.CASHIER]: "Cashier / Sales Associate",
  [ROLES.INVENTORY_MANAGER]: "Inventory Manager",
  [ROLES.ACCOUNTANT]: "Accountant",
};

/**
 * Role descriptions
 */
export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  [ROLES.SUPER_ADMIN]:
    "Full system access including tenant management and global settings",
  [ROLES.STORE_MANAGER]:
    "Manage store operations, staff, inventory oversight, and reports",
  [ROLES.CASHIER]: "Process sales, returns, and customer lookup",
  [ROLES.INVENTORY_MANAGER]:
    "Manage stock levels, purchase orders, and transfers",
  [ROLES.ACCOUNTANT]: "Handle reconciliation, tax reports, and financial exports",
};

// ============================================================================
// PERMISSION DEFINITIONS
// ============================================================================

/**
 * Available permissions in the system
 */
export const PERMISSIONS = {
  // Sales
  SALES_CREATE: "sales:create",
  SALES_READ: "sales:read",
  SALES_UPDATE: "sales:update",
  SALES_DELETE: "sales:delete",
  SALES_REFUND: "sales:refund",
  SALES_VOID: "sales:void",
  SALES_HOLD: "sales:hold",
  SALES_DISCOUNT_OVERRIDE: "sales:discount_override",
  SALES_PRICE_OVERRIDE: "sales:price_override",

  // Products
  PRODUCTS_CREATE: "products:create",
  PRODUCTS_READ: "products:read",
  PRODUCTS_UPDATE: "products:update",
  PRODUCTS_DELETE: "products:delete",

  // Inventory
  INVENTORY_READ: "inventory:read",
  INVENTORY_ADJUST: "inventory:adjust",
  INVENTORY_TRANSFER: "inventory:transfer",
  INVENTORY_RECEIVE: "inventory:receive",
  INVENTORY_PURCHASE_ORDER: "inventory:purchase_order",

  // Customers
  CUSTOMERS_CREATE: "customers:create",
  CUSTOMERS_READ: "customers:read",
  CUSTOMERS_UPDATE: "customers:update",
  CUSTOMERS_DELETE: "customers:delete",

  // Reports
  REPORTS_SALES: "reports:sales",
  REPORTS_INVENTORY: "reports:inventory",
  REPORTS_FINANCIAL: "reports:financial",
  REPORTS_EXPORT: "reports:export",

  // Users & Roles
  USERS_CREATE: "users:create",
  USERS_READ: "users:read",
  USERS_UPDATE: "users:update",
  USERS_DELETE: "users:delete",
  ROLES_MANAGE: "roles:manage",

  // Settings
  SETTINGS_STORE: "settings:store",
  SETTINGS_PAYMENT: "settings:payment",
  SETTINGS_TAX: "settings:tax",
  SETTINGS_SYSTEM: "settings:system",

  // Cash Management
  CASH_MANAGE: "cash:manage",
  CASH_RECONCILE: "cash:reconcile",
  CASH_VIEW_ALL: "cash:view_all",

  // Admin
  ADMIN_ACCESS: "admin:access",
  AUDIT_LOGS: "audit:logs",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

// ============================================================================
// ROLE-PERMISSION MAPPING
// ============================================================================

/**
 * Map each role to its permissions
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),

  [ROLES.STORE_MANAGER]: [
    // Sales
    PERMISSIONS.SALES_CREATE,
    PERMISSIONS.SALES_READ,
    PERMISSIONS.SALES_UPDATE,
    PERMISSIONS.SALES_REFUND,
    PERMISSIONS.SALES_VOID,
    PERMISSIONS.SALES_DISCOUNT_OVERRIDE,
    PERMISSIONS.SALES_PRICE_OVERRIDE,
    // Products
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_UPDATE,
    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.INVENTORY_TRANSFER,
    PERMISSIONS.INVENTORY_RECEIVE,
    PERMISSIONS.INVENTORY_PURCHASE_ORDER,
    // Customers
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_READ,
    PERMISSIONS.CUSTOMERS_UPDATE,
    // Reports
    PERMISSIONS.REPORTS_SALES,
    PERMISSIONS.REPORTS_INVENTORY,
    PERMISSIONS.REPORTS_FINANCIAL,
    PERMISSIONS.REPORTS_EXPORT,
    // Users
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_READ,
    PERMISSIONS.USERS_UPDATE,
    // Settings
    PERMISSIONS.SETTINGS_STORE,
    PERMISSIONS.SETTINGS_PAYMENT,
    PERMISSIONS.SETTINGS_TAX,
    // Cash
    PERMISSIONS.CASH_MANAGE,
    PERMISSIONS.CASH_RECONCILE,
    PERMISSIONS.CASH_VIEW_ALL,
    // Admin
    PERMISSIONS.ADMIN_ACCESS,
    PERMISSIONS.AUDIT_LOGS,
  ],

  [ROLES.CASHIER]: [
    // Sales
    PERMISSIONS.SALES_CREATE,
    PERMISSIONS.SALES_READ,
    PERMISSIONS.SALES_HOLD,
    // Products
    PERMISSIONS.PRODUCTS_READ,
    // Customers
    PERMISSIONS.CUSTOMERS_READ,
    // Cash
    PERMISSIONS.CASH_MANAGE,
  ],

  [ROLES.INVENTORY_MANAGER]: [
    // Products
    PERMISSIONS.PRODUCTS_CREATE,
    PERMISSIONS.PRODUCTS_READ,
    PERMISSIONS.PRODUCTS_UPDATE,
    // Inventory
    PERMISSIONS.INVENTORY_READ,
    PERMISSIONS.INVENTORY_ADJUST,
    PERMISSIONS.INVENTORY_TRANSFER,
    PERMISSIONS.INVENTORY_RECEIVE,
    PERMISSIONS.INVENTORY_PURCHASE_ORDER,
    // Reports
    PERMISSIONS.REPORTS_INVENTORY,
    PERMISSIONS.REPORTS_EXPORT,
  ],

  [ROLES.ACCOUNTANT]: [
    // Sales
    PERMISSIONS.SALES_READ,
    // Customers
    PERMISSIONS.CUSTOMERS_READ,
    // Reports
    PERMISSIONS.REPORTS_SALES,
    PERMISSIONS.REPORTS_FINANCIAL,
    PERMISSIONS.REPORTS_EXPORT,
    // Cash
    PERMISSIONS.CASH_VIEW_ALL,
    PERMISSIONS.CASH_RECONCILE,
    // Admin
    PERMISSIONS.AUDIT_LOGS,
  ],
};

// ============================================================================
// ROUTE PROTECTION CONFIGURATION
// ============================================================================

/**
 * Protected routes and their required permissions
 */
export const PROTECTED_ROUTES: Record<string, Permission[]> = {
  // POS Routes
  "/pos": [PERMISSIONS.SALES_CREATE],
  "/pos/checkout": [PERMISSIONS.SALES_CREATE],
  "/pos/transactions": [PERMISSIONS.SALES_READ],

  // Products
  "/products": [PERMISSIONS.PRODUCTS_READ],
  "/products/new": [PERMISSIONS.PRODUCTS_CREATE],
  "/products/edit": [PERMISSIONS.PRODUCTS_UPDATE],

  // Inventory
  "/inventory": [PERMISSIONS.INVENTORY_READ],
  "/inventory/adjustments": [PERMISSIONS.INVENTORY_ADJUST],
  "/inventory/transfers": [PERMISSIONS.INVENTORY_TRANSFER],
  "/inventory/purchase-orders": [PERMISSIONS.INVENTORY_PURCHASE_ORDER],

  // Customers
  "/customers": [PERMISSIONS.CUSTOMERS_READ],
  "/customers/new": [PERMISSIONS.CUSTOMERS_CREATE],

  // Reports
  "/reports": [PERMISSIONS.REPORTS_SALES],
  "/reports/sales": [PERMISSIONS.REPORTS_SALES],
  "/reports/inventory": [PERMISSIONS.REPORTS_INVENTORY],
  "/reports/financial": [PERMISSIONS.REPORTS_FINANCIAL],

  // Admin
  "/admin": [PERMISSIONS.ADMIN_ACCESS],
  "/admin/users": [PERMISSIONS.USERS_READ],
  "/admin/roles": [PERMISSIONS.ROLES_MANAGE],
  "/admin/settings": [PERMISSIONS.SETTINGS_STORE],
  "/admin/audit-logs": [PERMISSIONS.AUDIT_LOGS],
};

/**
 * Routes that require specific roles (in addition to permissions)
 */
export const ROLE_REQUIRED_ROUTES: Record<string, Role[]> = {
  "/admin": [ROLES.SUPER_ADMIN, ROLES.STORE_MANAGER],
  "/admin/users": [ROLES.SUPER_ADMIN, ROLES.STORE_MANAGER],
  "/admin/roles": [ROLES.SUPER_ADMIN],
  "/admin/settings": [ROLES.SUPER_ADMIN, ROLES.STORE_MANAGER],
  "/reports/financial": [
    ROLES.SUPER_ADMIN,
    ROLES.STORE_MANAGER,
    ROLES.ACCOUNTANT,
  ],
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Check if a role has any of the specified permissions
 */
export function hasAnyPermission(
  role: Role,
  permissions: Permission[]
): boolean {
  return permissions.some((perm) => hasPermission(role, perm));
}

/**
 * Check if a role has all of the specified permissions
 */
export function hasAllPermissions(
  role: Role,
  permissions: Permission[]
): boolean {
  return permissions.every((perm) => hasPermission(role, perm));
}

/**
 * Check if a role can access a specific route
 */
export function canAccessRoute(role: Role, route: string): boolean {
  // Check role-based restrictions first
  for (const [path, requiredRoles] of Object.entries(ROLE_REQUIRED_ROUTES)) {
    if (route.startsWith(path) && !requiredRoles.includes(role)) {
      return false;
    }
  }

  // Check permission-based restrictions
  for (const [path, requiredPermissions] of Object.entries(PROTECTED_ROUTES)) {
    if (route.startsWith(path)) {
      return hasAllPermissions(role, requiredPermissions);
    }
  }

  return true;
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(role: Role): Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

/**
 * Check if a role is a higher privilege than another
 */
export function isHigherRole(role: Role, thanRole: Role): boolean {
  const hierarchy: Role[] = [
    ROLES.CASHIER,
    ROLES.INVENTORY_MANAGER,
    ROLES.ACCOUNTANT,
    ROLES.STORE_MANAGER,
    ROLES.SUPER_ADMIN,
  ];
  return hierarchy.indexOf(role) > hierarchy.indexOf(thanRole);
}
