import "dotenv/config";
import { prisma } from "../src/lib/db";

async function seed() {
    console.log("🌱 Seeding database...");

    // Create demo clipper user
    const clipper = await prisma.user.upsert({
        where: { email: "demo@clipper.dev" },
        update: {},
        create: {
            id: "demo-user",
            email: "demo@clipper.dev",
            passwordHash: "demo-hashed",
            displayName: "Demo Clipper",
            role: "clipper",
        },
    });
    console.log("  ✓ Clipper:", clipper.email);

    // Create demo admin user
    const admin = await prisma.user.upsert({
        where: { email: "admin@clipper.dev" },
        update: {},
        create: {
            id: "demo-admin",
            email: "admin@clipper.dev",
            passwordHash: "admin-hashed",
            displayName: "Admin",
            role: "admin",
        },
    });
    console.log("  ✓ Admin:", admin.email);

    console.log("✅ Seed complete");
    process.exit(0);
}

seed().catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
});
