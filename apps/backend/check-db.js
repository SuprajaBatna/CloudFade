const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function check() {
    try {
        const users = await prisma.user.findMany();
        console.log("DB_USERS:", users.map(u => ({ email: u.email, role: u.role })));
    } catch (e) {
        console.error("DB_ERROR:", e);
    } finally {
        await prisma.$disconnect();
    }
}

check();
