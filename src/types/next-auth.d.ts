// ─── NextAuth Type Augmentation ─────────────────────────────

import "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            email: string;
            name: string;
            image?: string;
            role: "clipper" | "admin";
            displayName: string;
        };
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        userId: string;
        role: "clipper" | "admin";
        displayName: string;
    }
}
