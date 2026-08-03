import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Protected paths that require authentication
const protectedPaths = ["/api/auth/logout", "/api/auth/me"];

/**
 * Proxy (Middleware) to protect admin routes
 * Redirects to login if user is not authenticated
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get access token from cookies
  const accessToken = request.cookies.get("sb-access-token")?.value;

  // Check if the path is protected
  const isProtectedPath =
    pathname.startsWith("/admin") ||
    protectedPaths.some((path) => pathname.startsWith(path));

  // If trying to access protected route without token, redirect to login
  if (isProtectedPath && !accessToken) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If already logged in and trying to access login page, redirect to admin
  if (pathname === "/login" && accessToken) {
    const adminUrl = new URL("/admin", request.url);
    return NextResponse.redirect(adminUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes, except /api/auth/*)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
