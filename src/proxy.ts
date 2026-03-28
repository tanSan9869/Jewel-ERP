import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware() {
    // We can add advanced role-based routing here later.
    // For now, next-auth handles redirecting unauthenticated users to `/login`.
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        // Only require authentication for routes that aren't public
        const path = req.nextUrl.pathname;
        if (path.startsWith("/login") || path.startsWith("/register") || path.startsWith("/api/auth")) {
          return true; // allow public access
        }
        return !!token; // otherwise, require truthy token
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (API routes used by next-auth)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
