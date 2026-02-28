// ─── Route Protection Middleware (Edge-compatible) ───────────

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Public routes — no auth required
    if (
        pathname === "/" ||
        pathname === "/login" ||
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/_next") ||
        pathname === "/favicon.ico"
    ) {
        return NextResponse.next();
    }

    // Check for NextAuth session token cookie
    const token =
        req.cookies.get("authjs.session-token")?.value ||
        req.cookies.get("__Secure-authjs.session-token")?.value;

    // No session → redirect to appropriate login page
    if (!token) {
        if (pathname.startsWith("/dashboard")) {
            const adminLoginUrl = new URL("/login", req.url);
            adminLoginUrl.searchParams.set("mode", "admin");
            return NextResponse.redirect(adminLoginUrl);
        }
        // All other routes → regular login
        const loginUrl = new URL("/login", req.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
    }

    // For /dashboard routes, we can't check the role in Edge middleware
    // (no DB access). Role check happens at the page/API level instead.
    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    ],
};
