import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("Starting cleanup of duplicate malls...");
    const malls = await prisma.mall.findMany();
    const mallGroups: Record<string, typeof malls> = {};

    for (const mall of malls) {
        if (!mallGroups[mall.name]) mallGroups[mall.name] = [];
        mallGroups[mall.name].push(mall);
    }

    let deletedCount = 0;
    for (const [name, group] of Object.entries(mallGroups)) {
        if (group.length > 1) {
            console.log(`Duplicate found for mall ${name}. Keeping first, deleting ${group.length - 1} duplicates.`);
            const [toKeep, ...toDelete] = group;

            for (const d of toDelete) {
                // Find slots
                const slots = await prisma.parkingSlot.findMany({ where: { mallId: d.id } });
                const slotIds = slots.map(s => s.id);

                if (slotIds.length > 0) {
                    // Find bookings
                    const bookings = await prisma.booking.findMany({ where: { slotId: { in: slotIds } } });
                    const bookingIds = bookings.map(b => b.id);

                    if (bookingIds.length > 0) {
                        // Delete payments
                        await prisma.payment.deleteMany({ where: { bookingId: { in: bookingIds } } });
                        // Delete bookings
                        await prisma.booking.deleteMany({ where: { slotId: { in: slotIds } } });
                    }

                    // Delete slots
                    await prisma.parkingSlot.deleteMany({ where: { mallId: d.id } });
                }

                // Delete the mall
                await prisma.mall.delete({ where: { id: d.id } });
                deletedCount++;
            }
        }
    }

    console.log(`Cleanup complete. Deleted ${deletedCount} duplicate malls.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
