const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Get raw booking data from SQLite
    const bookings = await prisma.$queryRaw`SELECT id, slotId, status, startTime, endTime FROM Booking ORDER BY createdAt DESC LIMIT 10`;
    console.log('\n=== RAW BOOKING DATA FROM DB ===');
    console.log(JSON.stringify(bookings, null, 2));

    if (bookings.length > 0) {
        const b = bookings[0];
        console.log('\n=== TYPE CHECK ===');
        console.log('startTime type:', typeof b.startTime, '| value:', b.startTime);
        console.log('endTime type:', typeof b.endTime, '| value:', b.endTime);
        console.log('status:', b.status);
        
        // Try overlap query with Prisma ORM (same as app code)
        console.log('\n=== PRISMA ORM OVERLAP TEST ===');
        const start = new Date(b.startTime);
        const end = new Date(b.endTime);
        console.log('Querying with JS Date objects:');
        console.log('  start:', start.toISOString());
        console.log('  end:', end.toISOString());
        
        const overlaps = await prisma.booking.findMany({
            where: {
                slotId: b.slotId,
                status: { in: ['ACTIVE', 'COMPLETED'] },
                startTime: { lt: end },
                endTime: { gt: start }
            }
        });
        console.log('Overlap count:', overlaps.length, '(expected >= 1)');
        
        // Also test with raw SQL to see if DB comparison works
        console.log('\n=== RAW SQL OVERLAP TEST ===');
        const rawOverlaps = await prisma.$queryRaw`
            SELECT id, startTime, endTime, status 
            FROM Booking
            WHERE slotId = ${b.slotId}
            AND status IN ('ACTIVE', 'COMPLETED')
            AND startTime < ${b.endTime}
            AND endTime > ${b.startTime}
        `;
        console.log('Raw SQL overlap count:', rawOverlaps.length);
        console.log(JSON.stringify(rawOverlaps, null, 2));
    }
}

main().catch(console.error).finally(() => prisma.$disconnect());
