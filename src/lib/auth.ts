// ─── NextAuth.js v5 Configuration ───────────────────────────

import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "./db";

export const { handlers, signIn, signOut, auth } = NextAuth({
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
    ],

    callbacks: {
        async signIn({ user, account }) {
            if (account?.provider === "google" && user.email) {
                try {
                    // Find or create user
                    const existing = await prisma.user.findUnique({
                        where: { email: user.email },
                    });

                    if (!existing) {
                        await prisma.user.create({
                            data: {
                                email: user.email,
                                displayName: user.name ?? user.email.split("@")[0],
                                googleId: account.providerAccountId,
                                image: user.image,
                                avatarUrl: user.image,
                                role: "clipper", // Default role for new users
                            },
                        });
                    } else if (!existing.googleId) {
                        // Link Google account to existing user
                        await prisma.user.update({
                            where: { email: user.email },
                            data: {
                                googleId: account.providerAccountId,
                                image: user.image,
                                avatarUrl: user.image ?? existing.avatarUrl,
                            },
                        });
                    }
                } catch (error) {
                    console.error("Error in signIn callback:", error);
                    return false;
                }
            }
            return true;
        },

        async jwt({ token, user }) {
            if (user?.email) {
                const dbUser = await prisma.user.findUnique({
                    where: { email: user.email },
                    select: { id: true, role: true, displayName: true },
                });
                if (dbUser) {
                    token.userId = dbUser.id;
                    token.role = dbUser.role;
                    token.displayName = dbUser.displayName;
                }
            }
            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.userId as string;
                (session.user as Record<string, unknown>).role = token.role;
                (session.user as Record<string, unknown>).displayName = token.displayName;
            }
            return session;
        },
    },

    pages: {
        signIn: "/login",
    },
});
