import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function deleteMalls(ids: string[]) {
    if (ids.length === 0) return;
    const slots = await prisma.parkingSlot.findMany({ where: { mallId: { in: ids } } });
    const slotIds = slots.map(s => s.id);

    if (slotIds.length > 0) {
        const bookings = await prisma.booking.findMany({ where: { slotId: { in: slotIds } } });
        const bookingIds = bookings.map(b => b.id);

        if (bookingIds.length > 0) {
            await prisma.payment.deleteMany({ where: { bookingId: { in: bookingIds } } });
            await prisma.booking.deleteMany({ where: { id: { in: bookingIds } } });
        }
        await prisma.parkingSlot.deleteMany({ where: { id: { in: slotIds } } });
    }
    await prisma.mall.deleteMany({ where: { id: { in: ids } } });
}

async function main() {
    console.log("Starting cleanup...");

    // We are going to delete 'Nexus Mall' entirely.
    const nexusMallsToDel = await prisma.mall.findMany({
        where: { name: { in: ["Nexus Mall"] }, city: "Hyderabad" }
    });

    if (nexusMallsToDel.length) {
        const ids = nexusMallsToDel.map(m => m.id);
        await deleteMalls(ids);
        console.log(`Deleted ${ids.length} 'Nexus Mall' instances from database.`);
    }

    // 1. "Sarat City Mall-Gachibowli" -> "Sarath City Mall-Gachibowli"
    const sarathExists = await prisma.mall.findFirst({
        where: { name: "Sarath City Mall-Gachibowli" }
    });
    if (!sarathExists) {
        await prisma.mall.updateMany({
            where: { name: "Sarat City Mall-Gachibowli" },
            data: { name: "Sarath City Mall-Gachibowli" }
        });
        console.log("Renamed 'Sarat' to 'Sarath'");
    } else {
        const saratMalls = await prisma.mall.findMany({
            where: { name: "Sarat City Mall-Gachibowli" }
        });
        if (saratMalls.length > 0) {
            const ids = saratMalls.map(m => m.id);
            await deleteMalls(ids);
            console.log(`Deleted duplicate 'Sarat City Mall'`);
        }
    }

    // 2. "Nexus Mall-Kukatpally" -> "Nexus Mall -Kukatapally"
    const nexusKuExists = await prisma.mall.findFirst({
        where: { name: "Nexus Mall -Kukatapally" }
    });
    if (!nexusKuExists) {
        await prisma.mall.updateMany({
            where: { name: "Nexus Mall-Kukatpally" },
            data: { name: "Nexus Mall -Kukatapally" }
        });
        console.log("Renamed 'Nexus Mall-Kukatpally' to 'Nexus Mall -Kukatapally'");
    } else {
        const oldNexus = await prisma.mall.findMany({
            where: { name: "Nexus Mall-Kukatpally" }
        });
        if (oldNexus.length > 0) {
            const ids = oldNexus.map(m => m.id);
            await deleteMalls(ids);
            console.log(`Deleted duplicate 'Nexus Mall-Kukatpally'`);
        }
    }

    const malls = await prisma.mall.findMany({
        where: { city: "Hyderabad" },
    });
    console.log("Final Malls in Hyderabad:");
    malls.forEach(m => console.log(" -", m.name));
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
