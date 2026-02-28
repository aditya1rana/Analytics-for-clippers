import "dotenv/config";
import { prisma } from "./src/lib/db";

async function setAdmin() {
    try {
        const user = await prisma.user.update({
            where: { email: "aditya1234udit@gmail.com" },
            data: { role: "admin" },
        });
        console.log("✅ Successfully updated role to admin for:", user.email);
    } catch (error) {
        if (error.code === 'P2025') {
            console.log("❌ User not found. Have you logged in with Google at least once yet?");
        } else {
            console.error("❌ Error:", error);
        }
    }
    process.exit(0);
}

setAdmin();
