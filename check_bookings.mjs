import { PrismaClient } from './src/generated/prisma/index.js';
const prisma = new PrismaClient();

async function main() {
    const bookings = await prisma.booking.findMany({
        take: 10,
        include: { slot: { include: { mall: true } } },
        orderBy: { createdAt: 'desc' }
    });

    console.log(`\nTotal bookings found: ${bookings.length}\n`);
    for (const b of bookings) {
        console.log(`--- Booking ID: ${b.id} ---`);
        console.log(`  Status: ${b.status}`);
        console.log(`  Slot: ${b.slot.slotNumber} @ ${b.slot.mall.name}`);
        console.log(`  startTime (DB raw): ${b.startTime}`);
        console.log(`  endTime   (DB raw): ${b.endTime}`);
        console.log(`  startTime (ISO):    ${new Date(b.startTime).toISOString()}`);
        console.log(`  endTime   (ISO):    ${new Date(b.endTime).toISOString()}`);
    }

    // Test the overlap query directly
    if (bookings.length > 0) {
        const b = bookings[0];
        console.log(`\n\n=== Testing overlap query for booking ${b.id} ===`);
        console.log(`Query startTime: ${new Date(b.startTime).toISOString()}`);
        console.log(`Query endTime:   ${new Date(b.endTime).toISOString()}`);
        
        const start = new Date(b.startTime);
        const end = new Date(b.endTime);

        const overlaps = await prisma.booking.findMany({
            where: {
                slotId: b.slotId,
                status: { in: ['ACTIVE', 'COMPLETED'] },
                startTime: { lt: end },
                endTime: { gt: start }
            }
        });
        console.log(`Overlap query returned ${overlaps.length} result(s) (should be >= 1)`);
        for (const o of overlaps) {
            console.log(`  -> Booking ${o.id}, status: ${o.status}, start: ${new Date(o.startTime).toISOString()}, end: ${new Date(o.endTime).toISOString()}`);
        }
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
