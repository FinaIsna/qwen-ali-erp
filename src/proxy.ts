/**
 * Next.js Proxy (Middleware) for Route Protection
 * 
 * This proxy runs before every request and:
 * 1. Checks if the user is authenticated
 * 2. Validates route access based on RBAC permissions
 * 3. Redirects unauthorized users to appropriate pages
 */

import { NextResponse, type NextRequest } from "next/server";

// ============================================================================
// CONFIGURATION
// ============================================================================

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/api/auth",
  "/api/health",
  "/unauthorized",
];

// Routes that require specific permissions
const PROTECTED_ROUTES: Record<string, string[]> = {
  "/pos": ["sales:create"],
  "/products": ["products:read"],
  "/inventory": ["inventory:read"],
  "/customers": ["customers:read"],
  "/reports": ["reports:sales"],
  "/admin": ["admin:access"],
};

// Role-based route restrictions
const ROLE_RESTRICTED_ROUTES: Record<string, string[]> = {
  "/admin/users": ["super_admin", "store_manager"],
  "/admin/roles": ["super_admin"],
  "/admin/settings": ["super_admin", "store_manager"],
  "/reports/financial": ["super_admin", "store_manager", "accountant"],
};

// ============================================================================
// PROXY FUNCTION
// ============================================================================

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files and API health checks
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/public") ||
    pathname.includes(".") ||
    pathname === "/api/health"
  ) {
    return NextResponse.next();
  }

  // Get session from cookie
  const sessionCookie = request.cookies.get("pos_session")?.value;
  const userRole = request.cookies.get("user_role")?.value;
  const isAuthenticated = !!sessionCookie;

  // Check if route is public
  const isPublicRoute = PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Redirect authenticated users away from login page
  if (isPublicRoute && pathname === "/login" && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Protect authenticated routes (except public ones)
  if (!isPublicRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If authenticated, check role-based restrictions
  if (isAuthenticated && userRole) {
    for (const [route, allowedRoles] of Object.entries(ROLE_RESTRICTED_ROUTES)) {
      if (pathname.startsWith(route)) {
        if (!allowedRoles.includes(userRole)) {
          return NextResponse.redirect(new URL("/unauthorized", request.url));
        }
      }
    }
  }

  return NextResponse.next();
}

// ============================================================================
// CONFIG
// ============================================================================

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*|api/webhook).*)",
  ],
};
