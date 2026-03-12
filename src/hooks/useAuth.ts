/**
 * Authentication Store using Zustand
 *
 * Manages user authentication state, login, logout, and session management.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type User, type Session, type AuthState, type LoginCredentials } from "@/types";
import { type Role } from "@/lib/rbac";
import { hasPermission as checkPermission, canAccessRoute as checkRouteAccess } from "@/lib/rbac";

// Mock users for development
const MOCK_USERS: Record<string, User & { password: string }> = {
  admin: {
    id: "user-1",
    email: "admin@pos.com",
    name: "Super Admin",
    role: "super_admin" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/admin.png",
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: "admin123",
  },
  manager: {
    id: "user-2",
    email: "manager@pos.com",
    name: "Store Manager",
    role: "store_manager" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/manager.png",
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: "manager123",
  },
  cashier: {
    id: "user-3",
    email: "cashier@pos.com",
    name: "John Cashier",
    role: "cashier" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/cashier.png",
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: "cashier123",
  },
  inventory: {
    id: "user-4",
    email: "inventory@pos.com",
    name: "Jane Inventory",
    role: "inventory_manager" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/inventory.png",
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: "inventory123",
  },
  accountant: {
    id: "user-5",
    email: "accountant@pos.com",
    name: "Bob Accountant",
    role: "accountant" as Role,
    storeId: "store-1",
    avatarUrl: "/avatars/accountant.png",
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    password: "accountant123",
  },
};

interface AuthStore extends AuthState {
  // Actions
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  // Checkers
  hasPermission: (permission: string) => boolean;
  hasRole: (role: Role) => boolean;
  canAccessRoute: (route: string) => boolean;
  // Initialize
  checkAuth: () => void;
}

// Generate a mock session
function generateSession(userId: string): Session {
  return {
    id: `session-${Date.now()}`,
    userId,
    token: `mock-token-${Math.random().toString(36).substring(2)}`,
    refreshToken: `mock-refresh-${Math.random().toString(36).substring(2)}`,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      session: null,
      isAuthenticated: false,
      isLoading: false,

      // Check auth on mount
      checkAuth: () => {
        const state = get();
        if (state.session && state.user) {
          if (new Date(state.session.expiresAt) > new Date()) {
            set({ isAuthenticated: true, isLoading: false });
          } else {
            set({ user: null, session: null, isAuthenticated: false, isLoading: false });
          }
        } else {
          set({ isLoading: false });
        }
      },

      // Login with credentials
      login: async (credentials: LoginCredentials) => {
        set({ isLoading: true });
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Find user by email
        const mockUser = Object.values(MOCK_USERS).find(
          (u) => u.email === credentials.email
        );

        if (!mockUser) {
          set({ isLoading: false });
          return { success: false, error: "Invalid email or password" };
        }

        if (mockUser.password !== credentials.password) {
          set({ isLoading: false });
          return { success: false, error: "Invalid email or password" };
        }

        if (!mockUser.isActive) {
          set({ isLoading: false });
          return { success: false, error: "Account is deactivated" };
        }

        // Create session
        const { password, ...user } = mockUser;
        const session = generateSession(user.id);

        set({
          user,
          session,
          isAuthenticated: true,
          isLoading: false,
        });

        return { success: true };
      },

      // Logout
      logout: () => {
        set({
          user: null,
          session: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      // Set user directly (for OAuth or token-based auth)
      setUser: (user: User | null) => {
        set({
          user,
          isAuthenticated: !!user,
          isLoading: false,
        });
      },

      // Set session directly
      setSession: (session: Session | null) => {
        set({
          session,
          isAuthenticated: !!session,
          isLoading: false,
        });
      },

      // Check if user has a specific permission
      hasPermission: (permission: string) => {
        const { user } = get();
        if (!user) return false;
        return checkPermission(user.role, permission as any);
      },

      // Check if user has a specific role
      hasRole: (role: Role) => {
        const { user } = get();
        return user?.role === role;
      },

      // Check if user can access a route
      canAccessRoute: (route: string) => {
        const { user } = get();
        if (!user) return false;
        return checkRouteAccess(user.role, route);
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Hook for using auth in components
export function useAuth() {
  const store = useAuthStore();

  return {
    user: store.user,
    session: store.session,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    login: store.login,
    logout: store.logout,
    hasPermission: store.hasPermission,
    hasRole: store.hasRole,
    canAccessRoute: store.canAccessRoute,
    checkAuth: store.checkAuth,
  };
}

// Export mock users for testing
export { MOCK_USERS };
