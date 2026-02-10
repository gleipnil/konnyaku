import { withAuth } from "next-auth/middleware";
import { NextRequest, NextResponse } from "next/server";

// Public API routes that don't require authentication
const publicApiRoutes = [
  '/api/events', // GET only for list/search
];

export default withAuth(
  function middleware(req: NextRequest) {
    const path = req.nextUrl.pathname;
    const method = req.method;

    // Allow public GET requests to /api/events (list and search)
    if (method === 'GET' && (
      path === '/api/events' ||
      path.startsWith('/api/events/search') ||
      path.match(/^\/api\/events\/[^\/]+$/) // GET /api/events/[id]
    )) {
      return NextResponse.next();
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        const method = req.method;

        // Allow public GET requests to /api/events routes
        if (method === 'GET' && (
          path === '/api/events' ||
          path.startsWith('/api/events/search') ||
          path.match(/^\/api\/events\/[^\/]+$/)
        )) {
          return true;
        }

        // All other protected routes require authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/events/:path*",
    "/api/users/:path*",
    "/api/calendar/:path*",
    "/profile/:path*",
  ],
};
