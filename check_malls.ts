import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    const malls = await prisma.mall.findMany({
        where: { city: "Hyderabad" },
    });
    console.log("Malls in Hyderabad:", malls.map(m => m.name));
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
