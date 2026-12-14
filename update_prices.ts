import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function updatePrices() {
    console.log("Updating paid slot prices to 20 per hour...");
    const result = await prisma.parkingSlot.updateMany({
        where: { type: "PAID" },
        data: { pricePerHour: 20 }
    });
    console.log(`Updated ${result.count} paid slots.`);
    
    const hybridResult = await prisma.parkingSlot.updateMany({
        where: { type: "HYBRID" },
        data: { pricePerHour: 20 } // Hybrid is 20 per hour after free hours, update base to 20 just in case. But wait, hybrid price preview uses hardcoded 20 anyway.
    });
    console.log(`Updated ${hybridResult.count} hybrid slots.`);
}

updatePrices()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
